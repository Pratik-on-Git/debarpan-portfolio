// Runs once per server instance, before the server accepts requests
// (node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/instrumentation.md).
//
// This is where a misconfigured deploy is supposed to die. Without it, missing
// or wrong environment variables produced a site that looked completely healthy
// and then failed — sometimes silently and wrongly — at first use. See lib/env.ts.
export async function register() {
    const { validateBuildEnv, validateRuntimeEnv } = await import("@/lib/env")

    // `register` also runs during `next build`, and the two phases need
    // different checks. A build has no reason to hold AUTH_SECRET or the SMTP
    // password, so demanding them would only force credentials into CI. But it
    // DOES fix NEXT_PUBLIC_SITE_URL permanently, by inlining it into every
    // prerendered page — so that one has to be right here or not at all.
    if (process.env.NEXT_PHASE === "phase-production-build") {
        validateBuildEnv()
        return
    }

    validateRuntimeEnv()
}
