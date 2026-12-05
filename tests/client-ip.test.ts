import test from "node:test"
import assert from "node:assert/strict"

// Regression guard for the rate-limiter bypass the audit demonstrated: reading
// the LEFT-most X-Forwarded-For entry let a client choose its own throttle
// bucket, so six POSTs to /api/lead with a rotating header all succeeded where
// the 6th should have been a 429.
//
// TRUSTED_PROXY_HOPS is read once when lib/request.ts is first evaluated, so
// each hop count needs its own module instance. A distinct import specifier
// (the ?hops= suffix) gives us one, because the ESM loader keys its cache on
// the resolved URL.
const loadWithHops = async (hops: string) => {
    process.env.TRUSTED_PROXY_HOPS = hops
    return import(`../lib/request.ts?hops=${hops}`) as Promise<typeof import("../lib/request.ts")>
}

const withHeaders = (headers: Record<string, string>) => new Request("http://localhost/", { headers })

test("one trusted hop: the client cannot change its bucket by prepending entries", async () => {
    const { clientIp } = await loadWithHops("1")

    // A single trusted edge that replaces the header: one entry, the client.
    assert.equal(clientIp(withHeaders({ "x-forwarded-for": "9.9.9.9" })), "9.9.9.9")

    // A single trusted edge that appends: the entry it added is the last one.
    assert.equal(clientIp(withHeaders({ "x-forwarded-for": "1.1.1.1, 9.9.9.9" })), "9.9.9.9")

    // The attack: junk prepended by the client must be ignored, so every one
    // of these resolves to the SAME bucket rather than six different ones.
    const spoofed = ["203.0.113.1", "203.0.113.2", "evil", "", "::1"].map((entry) =>
        clientIp(withHeaders({ "x-forwarded-for": `${entry}, 9.9.9.9` }))
    )
    assert.deepEqual(new Set(spoofed), new Set(["9.9.9.9"]))

    // Whitespace around entries is normalised, and values stay bounded.
    assert.equal(clientIp(withHeaders({ "x-forwarded-for": "  1.1.1.1 ,   9.9.9.9   " })), "9.9.9.9")
    assert.ok(clientIp(withHeaders({ "x-forwarded-for": "x".repeat(300) })).length <= 64)
})

test("no trusted proxy: X-Forwarded-For is ignored entirely", async () => {
    const { clientIp } = await loadWithHops("0")

    // Directly exposed, so the header is pure client input and worthless.
    assert.equal(clientIp(withHeaders({ "x-forwarded-for": "203.0.113.5" })), "unknown")
    // Only a single-value header our own edge sets is trusted as a fallback.
    assert.equal(clientIp(withHeaders({ "x-forwarded-for": "203.0.113.5", "x-real-ip": "9.9.9.9" })), "9.9.9.9")
})

test("two trusted hops: the entry our nearest proxy saw is the second from the end", async () => {
    const { clientIp } = await loadWithHops("2")

    // client -> CDN -> origin proxy -> app. The CDN recorded 9.9.9.9; the
    // origin proxy then appended the CDN's own address, which is not the client.
    assert.equal(clientIp(withHeaders({ "x-forwarded-for": "evil, 9.9.9.9, 10.0.0.1" })), "9.9.9.9")
})

test("falls back rather than trusting a short chain or no header at all", async () => {
    const { clientIp } = await loadWithHops("1")

    assert.equal(clientIp(withHeaders({})), "unknown")
    assert.equal(clientIp(withHeaders({ "x-real-ip": "9.9.9.9" })), "9.9.9.9")
    // An empty / comma-only header holds no trusted hop, so it must not be used.
    assert.equal(clientIp(withHeaders({ "x-forwarded-for": " , ", "x-real-ip": "9.9.9.9" })), "9.9.9.9")
})

test("forwardedChain is diagnostic only: it reports the raw, tainted header", async () => {
    const { forwardedChain } = await loadWithHops("1")

    assert.equal(forwardedChain(withHeaders({ "x-forwarded-for": "evil, 9.9.9.9" })), "evil, 9.9.9.9")
    assert.equal(forwardedChain(withHeaders({})), "")
    assert.ok(forwardedChain(withHeaders({ "x-forwarded-for": "x".repeat(500) })).length <= 200)
})
