import mongoose from "mongoose"
import { connection } from "next/server"
import { connectDB } from "@/lib/databaseConnection"
import { log } from "@/lib/logger"
import { LEAD_DUPLICATE_INDEX } from "@/lib/leadIndexes"
import { isMailConfigured } from "@/lib/sendMail"

// Liveness and readiness, for an uptime monitor and for answering "is it the
// app or is it the database?" without reading logs. There was no such endpoint
// before, so there was no way to monitor the site at all.
//
// Reports states only — never a hostname, connection string, version or
// variable value. A health endpoint is unauthenticated by necessity, so it
// must not become a reconnaissance tool. It is outside the admin cookie's
// scope and `robots.ts` already disallows /api/, so it is neither indexed nor
// protected: it just says nothing worth stealing.
//
// Not the same check as lib/env.ts: that one runs at boot and refuses to serve
// at all. This one answers whether a server that did boot can still reach its
// dependencies right now.
export async function GET() {
    // Never prerendered or cached: a stale "ok" is worse than no check.
    await connection()

    const startedAt = Date.now()
    let database: "up" | "down" = "down"
    let duplicateGuard: "enforced" | "missing" | "unknown" = "unknown"

    try {
        await connectDB()
        // A real round trip. `readyState` only reports what the driver believes,
        // which stays optimistic through exactly the network partition this
        // endpoint exists to catch.
        await mongoose.connection.db?.admin().ping()
        database = "up"

        // Whether the contact form's duplicate guard is actually in force.
        // It is a unique index, and Mongoose's autoIndex cannot be relied on
        // to create it: an index build that meets existing duplicates fails,
        // and the failure arrives as an event on the model that nothing
        // listens for. Observed exactly that on a fresh database — every other
        // index was built and this one silently was not, leaving the guard
        // back to a read followed by a write with no sign anything was wrong.
        // `npm run indexes -- sync` is what creates it; this is how its
        // absence becomes visible instead of staying a quiet regression.
        const names = await mongoose.connection.db?.collection("leads").indexes()
        duplicateGuard = names?.some((index) => index.name === LEAD_DUPLICATE_INDEX) ? "enforced" : "missing"
    } catch (error) {
        log.error("health.database_unreachable", { latencyMs: Date.now() - startedAt }, error)
    }

    const ok = database === "up"

    return Response.json(
        {
            status: ok ? "ok" : "degraded",
            database,
            // Mail being unconfigured is not "degraded" — it is a working state
            // in development. But it is the single point of failure for admin
            // sign-in (codes are emailed and there is no password reset), so it
            // is worth being able to see from outside.
            mail: isMailConfigured() ? "configured" : "missing",
            // Not part of `ok`: without the index the form still works and
            // still de-duplicates on the ordinary path, it just loses the race
            // that two overlapping submissions can win. Worth seeing, not
            // worth failing a health check over.
            duplicateGuard,
            latencyMs: Date.now() - startedAt,
        },
        {
            status: ok ? 200 : 503,
            headers: { "Cache-Control": "no-store" },
        }
    )
}
