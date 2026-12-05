import type { NextConfig } from "next"
import { loadEnvConfig } from "@next/env"
import { validateBuildEnv } from "./lib/env.ts"

// next.config.ts is evaluated BEFORE Next loads .env / .env.local, so
// process.env is still bare here. This is Next's own loader, so the values the
// check sees are exactly the ones the build will inline. Idempotent: Next calls
// it again itself a moment later.
loadEnvConfig(process.cwd(), isDevPhase())

function isDevPhase() {
    return process.env.NODE_ENV !== "production" && process.env.NEXT_PHASE !== "phase-production-build"
}

// Checked HERE, not in instrumentation.ts, because `register()` is not called
// during `next build` (verified against Next 16.4.6: an unconditional throw in
// it does not fail a build) — whereas this file is evaluated for every build,
// dev server and start, so a throw stops a bad build before it writes anything.
//
// It has to be caught at build time: every public page is prerendered, so
// NEXT_PUBLIC_SITE_URL is inlined into the HTML and is already fixed by the
// time a server boots. Setting it only in the host's runtime environment is
// too late. That was a live defect — the deployed site served
// `<link rel="canonical" href="http://localhost:3000"/>` and a sitemap of
// localhost URLs, because .env is gitignored and the variable was never set in
// the project's settings.
validateBuildEnv()

const isDev = process.env.NODE_ENV !== "production"

// Content-Security-Policy for a site with no third-party scripts yet.
// 'unsafe-inline' is required for Next's inline bootstrap scripts; dev also
// needs 'unsafe-eval' (React refresh) and a websocket for HMR. When embeds
// (YouTube, Spotify, Behance…) are added to the Designer / Rapper pages, add
// their hosts to frame-src / img-src here.
const contentSecurityPolicy = [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
    `connect-src 'self'${isDev ? " ws: wss:" : ""}`,
    "frame-src 'none'",
    ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ")

const securityHeaders = [
    { key: "Content-Security-Policy", value: contentSecurityPolicy },
    { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=()" },
]

// The admin portal and its sign-in page must never be indexed. The header
// also covers redirects and client-rendered pages; layouts repeat it as meta.
const privatePageHeaders = ["/admin/:path*", "/auth/:path*"].map((source) => ({
    source,
    headers: [
        { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
        { key: "Cache-Control", value: "private, no-store" },
    ],
}))

// Everything under /public is served by Next with `public, max-age=0`, so all
// 26 MB of design assets were revalidated on every visit — including the
// ~630 KB of artwork the home page's Process section pulls in (four webp tiles
// plus the four traced SVGs the particle engine fetches at runtime), none of
// which goes through next/image and so none of which got the optimizer's
// caching either.
//
// Safe to make immutable because of a convention the project already relies
// on and documents: a replaced photo always gets a NEW filename, since the
// image optimizer caches by URL and reusing one would keep serving the old
// picture. If that convention is ever broken, a stale asset would be pinned
// for a year — so it is the one thing to remember when swapping artwork.
const staticAssetHeaders = [
    {
        source: "/img/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
    },
]

const nextConfig: NextConfig = {
    // Let the Next.js upgrade agent keep this app on security patches.
    experimental: {
        agentUpgrade: "security",
        authInterrupts: true,
    },
    cacheComponents: true,
    partialPrefetching: true,
    poweredByHeader: false,
    // Allow an isolated build while `next dev` is running (see CLAUDE.md).
    distDir: process.env.NEXT_DIST_DIR || ".next",
    // 75 is the default for everything; 90 is for the full-bleed case-study
    // photos (Results, next-project art), whose sources are only ~1.15× and
    // already carry a baked fade, so a second q75 pass shows as mush on wood
    // grain and fabric. Next 16 only serves qualities listed here.
    images: {
        qualities: [75, 90, 100],
        // The optimizer's own derivatives were served with
        // `max-age=14400, must-revalidate` (Next's default), so every four
        // hours it paid to re-encode bytes that cannot have changed: a
        // derivative is keyed by source URL, width, quality and format, and
        // the project's convention is that a replaced photo always gets a NEW
        // filename (the optimizer caches by URL, so reusing one would keep
        // serving the old picture). That convention is what makes a long TTL
        // safe here.
        minimumCacheTTL: 31536000,
    },
    turbopack: {
        rules: {
            "*.css": {
                loaders: ["@tailwindcss/turbopack"],
                as: "*.css",
            },
        },
    },
    async headers() {
        return [
            { source: "/:path*", headers: securityHeaders },
            ...privatePageHeaders,
            ...staticAssetHeaders,
        ]
    },
    async redirects() {
        return [
            // The designer page became the home page and its case studies
            // moved from /designer/work/<slug> to /works/<slug>. Temporary
            // (307) so nothing is cached permanently while the information
            // architecture is still settling.
            { source: "/designer", destination: "/", permanent: false },
            { source: "/designer/work", destination: "/works", permanent: false },
            { source: "/designer/work/:slug", destination: "/works/:slug", permanent: false },
            { source: "/admin", destination: "/admin/dashboard", permanent: false },
            { source: "/auth", destination: "/auth/login", permanent: false },
        ]
    },
}

export default nextConfig
