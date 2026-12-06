import { NextResponse, type NextRequest } from "next/server"
import { CASE_STUDY_SLUGS } from "@/lib/content/projects"
import { safeAdminCallback } from "@/lib/safeRedirect"
import { SESSION_COOKIE, sessionCookieOptions, verifySession } from "@/lib/session"

const VALID_CASE_STUDIES = new Set<string>(CASE_STUDY_SLUGS)

// Next 16 renamed middleware → proxy (Node runtime).
//   - /admin/* & /auth/*: optimistic, signature-only session check before UI
//     renders (authoritative DB check is requireAdmin() in lib/authentication.ts).
//   - /works/*: validates known case-study slugs before streaming starts so
//     unknown slugs return a real HTTP 404 instead of streaming a 200 shell.
export async function proxy(request: NextRequest) {
    try {
        return await route(request)
    } catch (error) {
        // The proxy sits in front of prerendered public pages that need
        // nothing from it, so anything thrown here must not become their 500.
        // (/works/<slug> went down this way once already — see
        // instrumentation.ts.) Public paths are let through to the page they
        // were going to; /admin fails closed, to sign-in, because the real
        // check is requireAdmin() on the server anyway.
        console.error(JSON.stringify({ level: "error", event: "proxy.error", time: new Date().toISOString(), errorMessage: error instanceof Error ? error.message : String(error) }))
        if (request.nextUrl.pathname.startsWith("/admin")) {
            return NextResponse.redirect(new URL("/auth/login", request.url))
        }
        return NextResponse.next()
    }
}

async function route(request: NextRequest) {
    const { pathname, search } = request.nextUrl

    if (pathname === "/works") {
        return NextResponse.next()
    }

    if (pathname.startsWith("/works/")) {
        const rest = pathname.slice("/works/".length).replace(/\/+$/, "")
        if (!rest || rest.includes("/") || !VALID_CASE_STUDIES.has(rest)) {
            return NextResponse.rewrite(new URL("/__not_found__", request.url))
        }
        return NextResponse.next()
    }

    const session = await verifySession(request.cookies.get(SESSION_COOKIE)?.value).catch(() => null)

    // /auth/* — already signed in? Go straight to the portal.
    if (pathname.startsWith("/auth")) {
        if (session) {
            const target = safeAdminCallback(request.nextUrl.searchParams.get("callback"))
            return NextResponse.redirect(new URL(target, request.url))
        }
        return NextResponse.next()
    }

    // /admin/* — signed out (or token expired/tampered) → sign in, then return.
    if (pathname.startsWith("/admin")) {
        if (!session) {
            const loginUrl = new URL("/auth/login", request.url)
            loginUrl.searchParams.set("callback", safeAdminCallback(pathname + search))
            const res = NextResponse.redirect(loginUrl)
            // Drop a stale/invalid cookie so it isn't re-sent on every request.
            // (__Host- cookies are only cleared with the same Secure/Path attributes.)
            if (request.cookies.has(SESSION_COOKIE)) res.cookies.set(SESSION_COOKIE, "", { ...sessionCookieOptions, maxAge: 0 })
            return res
        }
    }

    return NextResponse.next()
}

export const config = {
    matcher: ["/admin/:path*", "/auth/:path*", "/works/:path+"],
}
