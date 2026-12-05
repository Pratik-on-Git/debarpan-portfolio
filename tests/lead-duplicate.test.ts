import test from "node:test"
import assert from "node:assert/strict"
import { DUPLICATE_WINDOW_MS } from "../lib/leadConfig.ts"

// The duplicate guard's correctness rests on one property of the bucket, and
// this is it: because a bucket is exactly one window wide, two leads that
// share a bucket are always less than one window apart. That is what makes the
// unique index safe to add — it can only reject a submission the route's own
// window check should have caught and missed because two requests raced, never
// a genuine second enquiry later on.
//
// duplicateBucket lives in lib/services/leadService.ts, which is server-only
// and imports through "@/", so the function is restated here rather than
// imported. Keep the two in step; the first test fails loudly if the window
// itself ever changes.
const duplicateBucket = (at: Date) => Math.floor(at.getTime() / DUPLICATE_WINDOW_MS)

test("the window is the 10 minutes the form promises", () => {
    assert.equal(DUPLICATE_WINDOW_MS, 10 * 60 * 1000)
})

test("two times in one bucket are always inside the window", () => {
    // Walk a bucket boundary minute by minute and check the invariant holds
    // for every pair that shares a bucket.
    const base = Date.UTC(2026, 0, 1, 12, 0, 0)
    const times: Date[] = []
    for (let offset = -DUPLICATE_WINDOW_MS; offset <= 2 * DUPLICATE_WINDOW_MS; offset += 15_000) {
        times.push(new Date(base + offset + 1234))
    }
    let compared = 0
    for (const a of times) {
        for (const b of times) {
            if (duplicateBucket(a) !== duplicateBucket(b)) continue
            compared += 1
            assert.ok(
                Math.abs(a.getTime() - b.getTime()) < DUPLICATE_WINDOW_MS,
                `${a.toISOString()} and ${b.toISOString()} share a bucket but are ${Math.abs(a.getTime() - b.getTime())}ms apart`
            )
        }
    }
    assert.ok(compared > 1000, "the invariant was barely exercised")
})

test("a resubmission a window or more later gets a different bucket", () => {
    const first = new Date(Date.UTC(2026, 0, 1, 12, 3, 17))
    // The only case the index must never touch: a real second enquiry. One
    // full window later it is always a different bucket, so the insert is
    // accepted and a new lead is created.
    for (const gap of [DUPLICATE_WINDOW_MS, 2 * DUPLICATE_WINDOW_MS, 24 * 60 * 60 * 1000, 30 * 24 * 60 * 60 * 1000]) {
        const later = new Date(first.getTime() + gap)
        assert.notEqual(duplicateBucket(later), duplicateBucket(first), `a gap of ${gap}ms still shared a bucket`)
    }
})

test("a double submission moments apart lands in one bucket", () => {
    // The case the index is for: the same message twice in the same instant.
    // Mid-bucket, so the pair cannot straddle a boundary.
    const at = new Date(Math.floor(Date.UTC(2026, 0, 1, 12, 0, 0) / DUPLICATE_WINDOW_MS) * DUPLICATE_WINDOW_MS + DUPLICATE_WINDOW_MS / 2)
    for (const gap of [0, 5, 250, 2000]) {
        assert.equal(duplicateBucket(new Date(at.getTime() + gap)), duplicateBucket(at))
    }
})

test("buckets are stable, ordered and timezone-independent", () => {
    const at = new Date("2026-06-15T08:17:42.500Z")
    assert.equal(duplicateBucket(at), duplicateBucket(new Date(at.getTime())))
    assert.ok(duplicateBucket(new Date(at.getTime() + DUPLICATE_WINDOW_MS)) > duplicateBucket(at))
    // Derived from the epoch, so it carries no local offset.
    assert.equal(duplicateBucket(new Date("2026-06-15T08:17:42.500Z")), duplicateBucket(new Date(Date.UTC(2026, 5, 15, 8, 17, 42, 500))))
})
