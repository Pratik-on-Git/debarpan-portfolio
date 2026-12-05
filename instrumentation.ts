import type { Instrumentation } from "next"

// Runs once per server instance, before the server accepts requests
// (node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/instrumentation.md).
//
// This is where a misconfigured deploy is supposed to die. Without it, missing
// or wrong environment variables produced a site that looked completely healthy
// and then failed — sometimes silently and wrongly — at first use. See lib/env.ts.
export async function register() {
    const { validateBuildEnv, validateRuntimeEnv } = await import("@/lib/env")

    // Verified against Next 16.4.6: `register` is NOT called during
    // `next build`, so the build-time check lives in next.config.ts instead.
    // This branch is only a safety net if that ever changes.
    if (process.env.NEXT_PHASE === "phase-production-build") {
        validateBuildEnv()
        return
    }

    validateRuntimeEnv()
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
