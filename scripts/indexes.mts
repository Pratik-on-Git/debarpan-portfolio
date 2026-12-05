#!/usr/bin/env node
// Index management for the lead collection.
//
//   npm run indexes              report what the database holds vs the schema
//   npm run indexes -- sync      create what is missing, drop what is obsolete
//
// Mongoose's autoIndex creates missing indexes on its own the first time the
// model is used, so `sync` exists for the half it will never do: dropping an
// index the schema no longer declares. Three index definitions were widened
// when the admin list's sorts were fixed, and the narrower originals they
// replaced are prefixes of the new keys — redundant, still paid for on every
// write, and invisible without a command like this.
//
// Reads .env / .env.local (see package.json). Needs database access, same
// trust boundary as scripts/admin.mts. Runs on Node's built-in TypeScript type
// stripping (Node >= 22.18).
//
// It talks to the driver directly rather than importing the model, because
// models/Lead.model.ts resolves `@/` aliases that only the bundler provides.
// lib/leadIndexes.ts is the one list both it and the schema read, so this can
// never check against a stale copy.

import mongoose from "mongoose"
import { LEAD_INDEXES, LEAD_RESERVED_INDEX_NAMES } from "../lib/leadIndexes.ts"

const command = process.argv[2] ?? "list"

if (command !== "list" && command !== "sync") {
    console.error(`\n✖ Unknown command "${command}". Expected "list" or "sync".\n`)
    process.exit(1)
}

const uri = process.env.MONGODB_URI
if (!uri) {
    console.error("\n✖ MONGODB_URI is not set.\n")
    process.exit(1)
}

await mongoose.connect(uri, {
    dbName: process.env.MONGODB_DB_NAME || "debarpan-portfolio",
    serverSelectionTimeoutMS: 10_000,
})

const db = mongoose.connection.db
if (!db) {
    console.error("\n✖ Connected but no database handle.\n")
    await mongoose.disconnect()
    process.exit(1)
}

const leads = db.collection("leads")
const live = await leads.indexes()
const liveNames = new Set(live.map((index) => index.name).filter((name): name is string => Boolean(name)))
const wanted = new Set(LEAD_INDEXES.map((spec) => spec.name))
const reserved = new Set(LEAD_RESERVED_INDEX_NAMES)

// Matched on key pattern as well as name. MongoDB refuses to create an index
// whose key pattern already exists under a different name, so a rename in
// lib/leadIndexes.ts would otherwise show up here as "create this, drop that"
// and then fail on the create. Reporting the clash is far better than
// attempting it.
const signature = (key: Record<string, unknown>) => JSON.stringify(Object.entries(key))
const liveByKey = new Map(live.filter((index) => index.name).map((index) => [signature(index.key), index.name as string]))

const renamed = LEAD_INDEXES.filter((spec) => {
    const existing = liveByKey.get(signature(spec.key))
    return existing !== undefined && existing !== spec.name
})
const missing = LEAD_INDEXES.filter((spec) => !liveNames.has(spec.name) && !liveByKey.has(signature(spec.key)))
const wantedKeys = new Set(LEAD_INDEXES.map((spec) => signature(spec.key)))
const obsolete = live
    .filter((index) => index.name && !wanted.has(index.name) && !reserved.has(index.name) && !wantedKeys.has(signature(index.key)))
    .map((index) => index.name as string)

console.log(`\nCollection: leads (${await leads.countDocuments({})} documents)\n`)
console.log("In the database:")
for (const index of live) {
    const name = index.name ?? "(unnamed)"
    const tag = reserved.has(name)
        ? "reserved"
        : wanted.has(name)
          ? "in schema"
          : wantedKeys.has(signature(index.key))
            ? "RENAMED"
            : "OBSOLETE"
    const notes = [index.collation ? "collated" : "", index.unique ? "unique" : "", index.partialFilterExpression ? "partial" : ""].filter(Boolean)
    console.log(`  ${tag.padEnd(9)} ${name.padEnd(30)} ${JSON.stringify(index.key)}${notes.length ? ` [${notes.join(", ")}]` : ""}`)
}

if (missing.length) {
    console.log("\nDeclared by the schema but not in the database:")
    for (const spec of missing) {
        const notes = [spec.collation ? "collated" : "", spec.unique ? "unique" : "", spec.partialFilterExpression ? "partial" : ""].filter(Boolean)
        console.log(`  ${spec.name.padEnd(30)} ${JSON.stringify(spec.key)}${notes.length ? ` [${notes.join(", ")}]` : ""}`)
    }
}

if (renamed.length) {
    console.log("\n✖ These already exist under a different name. MongoDB will not create a")
    console.log("  second index with the same key pattern, so Mongoose's autoIndex would fail")
    console.log("  on every cold start. Either restore the old name in lib/leadIndexes.ts or")
    console.log("  drop the existing index deliberately first:")
    for (const spec of renamed) {
        console.log(`    ${spec.name} wants ${JSON.stringify(spec.key)}, already live as ${liveByKey.get(signature(spec.key))}`)
    }
    await mongoose.disconnect()
    process.exit(1)
}

if (command === "list") {
    console.log(
        missing.length || obsolete.length
            ? `\n${missing.length} to create, ${obsolete.length} to drop. Run: npm run indexes -- sync\n`
            : "\nNothing to do.\n"
    )
    await mongoose.disconnect()
    process.exit(0)
}

// Create first, then drop. If the process dies in between, the collection is
// left with a redundant index rather than without one the list queries need.
for (const spec of missing) {
    console.log(`\n→ creating ${spec.name}`)
    await leads.createIndex(spec.key, {
        name: spec.name,
        ...(spec.collation ? { collation: spec.collation } : {}),
        ...(spec.unique ? { unique: true } : {}),
        ...(spec.partialFilterExpression ? { partialFilterExpression: spec.partialFilterExpression } : {}),
    })
}

for (const name of obsolete) {
    console.log(`→ dropping ${name}`)
    await leads.dropIndex(name)
}

console.log(`\n✔ ${missing.length} created, ${obsolete.length} dropped.`)
console.log("  Rollback: an index is derived data — re-running this after reverting")
console.log("  lib/leadIndexes.ts restores whatever that revision declares.\n")

await mongoose.disconnect()
