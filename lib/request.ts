import { createHmac } from "node:crypto"

// How many proxies we actually trust to have appended to X-Forwarded-For.
// 0 = the app is directly exposed, so the header is ignored entirely.
// 1 = one trusted edge (Vercel, a single nginx, Cloudflare). The default.
//
// This number is a trust boundary, not a performance knob: setting it higher
// than the real hop count lets a client choose its own rate-limit bucket
// again, and setting it lower collapses every visitor into one bucket.
const TRUSTED_PROXY_HOPS = Math.max(0, Math.min(5, Number(process.env.TRUSTED_PROXY_HOPS ?? 1) || 0))

// Best-effort client IP, used only for throttling and a hashed abuse trail —
// never for authorization.
//
// X-Forwarded-For is a list that each proxy APPENDS to, which means the
// left-most entries are whatever the original client sent. Reading the
// left-most entry (as this did until the audit) let anyone pick their own
// bucket: six POSTs to /api/lead with a rotating header all succeeded where
// the 6th should have been a 429, defeating every public throttle in the app
// at once — including the one protecting the owner's SMTP quota, and with it
// their ability to receive a sign-in code.
//
// So we count in from the RIGHT instead. With N trusted hops, the Nth entry
// from the end is the address our own nearest proxy observed, and everything
// to its left is untrusted client input. This is correct whether the edge
// appends to the header or replaces it outright: with a single hop, a
// replaced header is a one-entry list whose last entry is the client, and an
// appended one ends with the address the edge saw.
export function clientIp(request: Request): string {
    if (TRUSTED_PROXY_HOPS > 0) {
        const chain = (request.headers.get("x-forwarded-for") ?? "")
            .split(",")
            .map((entry) => entry.trim())
            .filter(Boolean)
        const observed = chain[chain.length - TRUSTED_PROXY_HOPS]
        if (observed) return observed.slice(0, 64)
    }
    // No trusted proxy, or a header too short to hold the hop we expect: fall
    // back to a single-value header our own edge sets, never to a list the
    // client can prepend to.
    return (request.headers.get("x-real-ip") || "unknown").slice(0, 64)
}

// The raw chain, for one diagnostic log line at startup-ish time so the real
// hop count can be confirmed against production traffic before TRUSTED_PROXY_HOPS
// is trusted. Never use this for throttling or storage — it is client-tainted.
export function forwardedChain(request: Request): string {
    return (request.headers.get("x-forwarded-for") ?? "").slice(0, 200)
}

// Leads keep a keyed hash of the IP, not the IP itself: enough to spot one
// sender flooding the form, without storing personal data in the clear.
export function hashIp(ip: string): string {
    const key = process.env.AUTH_SECRET || "dev-only-key"
    return createHmac("sha256", key).update(ip).digest("hex").slice(0, 32)
}

// CSRF guard for cookie-authenticated mutations. Session cookies are already
// SameSite=Strict; this rejects any request a browser marks as coming from
// another site. Non-browser clients (no Origin, no Sec-Fetch-Site) pass, but
// they don't carry the admin's cookies anyway.
export function isSameOrigin(request: Request): boolean {
    const origin = request.headers.get("origin")
    if (origin) {
        const host = request.headers.get("x-forwarded-host") || request.headers.get("host")
        try {
            return Boolean(host) && new URL(origin).host === host
        } catch {
            return false
        }
    }
    const site = request.headers.get("sec-fetch-site")
    return !site || site === "same-origin" || site === "none"
}
