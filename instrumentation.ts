import type { Instrumentation } from "next"

// Runs once per server instance, before the server accepts requests
// (node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/instrumentation.md).
//
// This is where a misconfigured deploy is supposed to die. Without it, missing
// or wrong environment variables produced a site that looked completely healthy
// and then failed — sometimes silently and wrongly — at first use. See lib/env.ts.
export async function register() {
    const { validateBuildEnv, EnvironmentError, runtimeEnvReport } = await import("@/lib/env")

    // Verified against Next 16.4.6: `register` is NOT called during
    // `next build`, so the build-time check lives in next.config.ts instead.
    // This branch is only a safety net if that ever changes.
    if (process.env.NEXT_PHASE === "phase-production-build") {
        validateBuildEnv()
        return
    }

    let report
    try {
        report = runtimeEnvReport()
    } catch (error) {
        // The checker itself failing must not be the thing that takes the site
        // down either — that is the whole point of what follows.
        await reportBadEnvironment(error, [])
        return
    }
    if (report.ok) return

    await reportBadEnvironment(new EnvironmentError(report.problems), report.keys)
}

// Why a misconfigured deploy no longer refuses to serve in production.
//
// `register()` used to call validateRuntimeEnv(), which throws. That throw is
// not scoped to the thing that is missing: Next awaits instrumentation before
// it runs ANY server code, and — verified in
// node_modules/next/dist/build/templates/middleware.js — the Node-runtime
// proxy awaits it too. So one unset variable in the host's project settings
// took down every request that reaches a function: /works/<slug>, /admin/*,
// /auth/* (matched by proxy.ts) and every /api route, as an opaque
// "Internal Server Error" with no clue on the page. Only the prerendered
// pages the CDN serves without invoking anything stayed up, which is why the
// site looked half-alive rather than broken. That was a live outage: every
// case study 500ed while the home page was fine.
//
// The build-time gate in next.config.ts is unchanged and still hard-fails —
// that is where a bad value can still be caught before anything is written.
// At runtime the rule is instead: fail where the missing thing is actually
// needed. connectDB(), secretKey() and configuredAdminEmail() each already
// check their own variable and fail on use ("defence in depth", lib/env.ts),
// so admin and the lead API still refuse to work with a bad config — while
// the public portfolio, which needs none of them, keeps serving.
//
// The cost of not throwing is that a bad deploy no longer announces itself by
// dying, so it has to announce itself some other way: one structured error log
// per server instance, and `configuration: "invalid"` from GET /api/health
// (which also turns 503, so an uptime monitor catches it).
async function reportBadEnvironment(error: unknown, keys: string[]) {
    const { log } = await import("@/lib/logger")
    // Names only, never values — the same rule the health endpoint follows.
    log.error("env.invalid", { keys: keys.join(",") || null }, error)

    // On a developer's machine the old behaviour is the useful one: stop now,
    // with the list, instead of letting them chase a 500 later.
    if (process.env.NODE_ENV !== "production") throw error
}

// Every server-side error Next catches, as one structured line. Without this,
// a failure during rendering or inside a route handler left nothing behind
// that could be correlated with the visitor who hit it.
//
// `error` is typed unknown on purpose: the docs warn it may not be the original
// instance, because React can re-wrap an error thrown while rendering a Server
// Component. That is why the digest matters — it is the only link between the
// "something went wrong" screen a visitor sees and this log line.
export const onRequestError: Instrumentation.onRequestError = async (error, request, context) => {
    const { log } = await import("@/lib/logger")

    log.error(
        "request.error",
        {
            // The route fields are what triage actually needs. `request.path`
            // includes the query string, which on an admin route can carry a
            // search term the owner typed, so nothing else about the request
            // (headers above all) is logged.
            path: request.path,
            method: request.method,
            routerKind: context.routerKind,
            routePath: context.routePath,
            routeType: context.routeType,
            // `renderType` is documented but is not on RequestErrorContext in
            // 16.4.6 (node_modules/next/dist/server/instrumentation/types.d.ts),
            // so it is deliberately not read here.
            renderSource: context.renderSource,
            revalidateReason: context.revalidateReason,
        },
        error
    )
}
