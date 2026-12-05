import test from "node:test"
import assert from "node:assert/strict"
import { LEAD_SORTS } from "../lib/leadConfig.ts"
import {
    LEAD_COLLATED_SORTS,
    LEAD_DUPLICATE_INDEX,
    LEAD_INDEXES,
    LEAD_NAME_COLLATION,
    LEAD_RESERVED_INDEX_NAMES,
    LEAD_SORT_KEYS,
} from "../lib/leadIndexes.ts"

// MongoDB can serve a sort from an index without a blocking in-memory SORT
// stage only when, after the leading equality-matched fields, the remaining
// index keys begin with the sort pattern in full — in the same directions, or
// in every direction reversed (which it walks backwards).
//
// This is the rule these tests hold the schema to. It is what explain() was
// used to confirm against the live collection: with the sort covered the
// winning plan is LIMIT <- FETCH <- IXSCAN, and without it SORT <- FETCH <-
// IXSCAN, which reads every matching lead before the page limit applies.
function servesSort(indexKey: Record<string, 1 | -1>, sortKey: Record<string, 1 | -1>): boolean {
    const indexFields = Object.keys(indexKey)
    const sortFields = Object.keys(sortKey)

    // The sort may begin anywhere in the index, as long as everything before
    // it is a field the list filters on by equality. `deletedAt` is always
    // matched by equality in the inbox view, which is the hot path.
    for (let start = 0; start <= indexFields.length - sortFields.length; start++) {
        const slice = indexFields.slice(start, start + sortFields.length)
        if (slice.join() !== sortFields.join()) continue
        const sameDirection = sortFields.every((field) => indexKey[field] === sortKey[field])
        const allReversed = sortFields.every((field) => indexKey[field] === -sortKey[field])
        if (sameDirection || allReversed) return true
    }
    return false
}

test("every sort the admin list offers is covered by an index", () => {
    for (const option of LEAD_SORTS) {
        const sortKey = LEAD_SORT_KEYS[option.value]
        assert.ok(sortKey, `${option.value} has no sort key`)
        const covering = LEAD_INDEXES.filter((spec) => servesSort(spec.key, sortKey))
        assert.ok(
            covering.length > 0,
            `the "${option.value}" sort ${JSON.stringify(sortKey)} is not covered by any index, so MongoDB will sort it in memory`
        )
    }
})

test("the filtered list views keep their sort covered", () => {
    // The two filters the table can combine with a date sort. Each needs an
    // index where the filtered field sits in the equality prefix and the sort
    // still follows.
    const newest = LEAD_SORT_KEYS.newest
    for (const field of ["isRead", "status"]) {
        const covering = LEAD_INDEXES.filter(
            (spec) => Object.keys(spec.key).includes(field) && servesSort(spec.key, newest)
        )
        assert.ok(covering.length > 0, `filtering by ${field} and sorting newest-first is not index-covered`)
    }
})

test("every sort ends in an _id tiebreaker so paging is stable", () => {
    for (const [name, key] of Object.entries(LEAD_SORT_KEYS)) {
        const fields = Object.keys(key)
        assert.equal(fields.at(-1), "_id", `the ${name} sort has no _id tiebreaker, so pages can repeat or skip a lead`)
    }
})

test("only the by-name sort asks for a collation", () => {
    assert.deepEqual([...LEAD_COLLATED_SORTS], ["name"])
    // A collated query cannot take its ordering from a simple-collation index,
    // so every collated sort needs its own collated index — and nothing else
    // should be paying that cost.
    const collated = LEAD_INDEXES.filter((spec) => spec.collation)
    assert.equal(collated.length, LEAD_COLLATED_SORTS.length)
    for (const sortName of LEAD_COLLATED_SORTS) {
        const sortKey = LEAD_SORT_KEYS[sortName]
        assert.ok(
            collated.some((spec) => servesSort(spec.key, sortKey)),
            `the collated "${sortName}" sort has no collated index to serve it`
        )
    }
})

test("the collated index uses exactly the collation the query sends", () => {
    // An index whose collation differs from the query's by even one field is
    // an index the query cannot use. They come from one constant for that
    // reason; this asserts nothing has been written out by hand since.
    for (const spec of LEAD_INDEXES) {
        if (spec.collation) assert.deepEqual(spec.collation, LEAD_NAME_COLLATION)
    }
})

test("index names are unique and never collide with the reserved ones", () => {
    const names = LEAD_INDEXES.map((spec) => spec.name)
    assert.equal(new Set(names).size, names.length, "two indexes share a name")
    for (const name of names) {
        assert.ok(!LEAD_RESERVED_INDEX_NAMES.includes(name), `${name} collides with an index MongoDB or the schema already owns`)
        // scripts/indexes.mts drops anything live that the list does not name,
        // so an unnamed index would be created and then dropped on every sync.
        assert.ok(name.length > 0)
    }
})

test("servesSort rejects the shapes that forced the in-memory sort", () => {
    // The three indexes this change replaced, against the sorts they were
    // supposed to serve. Each one is why explain() showed a SORT stage.
    assert.equal(servesSort({ deletedAt: 1, createdAt: -1 }, { createdAt: -1, _id: -1 }), false)
    assert.equal(servesSort({ deletedAt: 1, isRead: 1 }, { createdAt: -1, _id: -1 }), false)
    assert.equal(servesSort({ deletedAt: 1, status: 1 }, { createdAt: -1, _id: -1 }), false)
    // And the positive cases, so the helper is not trivially failing.
    assert.equal(servesSort({ deletedAt: 1, createdAt: -1, _id: -1 }, { createdAt: -1, _id: -1 }), true)
    // Reversed in every field: MongoDB walks the index backwards.
    assert.equal(servesSort({ deletedAt: 1, createdAt: -1, _id: -1 }, { createdAt: 1, _id: 1 }), true)
    // Reversed in only some fields: it cannot.
    assert.equal(servesSort({ deletedAt: 1, createdAt: -1, _id: -1 }, { createdAt: 1, _id: -1 }), false)
})

test("the duplicate index exists, is unique, and is partial", () => {
    const spec = LEAD_INDEXES.find((index) => index.name === LEAD_DUPLICATE_INDEX)
    assert.ok(spec, "the duplicate guard's index is missing")
    assert.equal(spec.unique, true, "without unique: true the index enforces nothing")
    // Leads written before the bucket existed carry none. Without the filter
    // they would all share the key (fingerprint, null), so two legacy leads
    // from one sender with the same message would fail the index build.
    assert.deepEqual(spec.partialFilterExpression, { duplicateBucket: { $type: "number" } })
    assert.deepEqual(Object.keys(spec.key), ["fingerprint", "duplicateBucket"])
})

test("it is the only index that enforces anything", () => {
    // Every other index here is for speed. A unique index added by accident
    // would start rejecting writes, so this is worth pinning.
    const unique = LEAD_INDEXES.filter((index) => index.unique).map((index) => index.name)
    assert.deepEqual(unique, [LEAD_DUPLICATE_INDEX])
})
