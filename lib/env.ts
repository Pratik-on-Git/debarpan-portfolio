import { z } from "zod"

// Deliberately NOT marked "server-only": next.config.ts imports
// validateBuildEnv() from here, and that runs in plain Node outside the React
// server graph. Nothing in this module exports an environment VALUE — only
// functions that check them and throw — so there is no secret to leak.

// Boot-time environment validation.
//
// Every required variable used to be checked lazily, at first use: AUTH_SECRET
// inside secretKey(), MONGODB_URI inside connectDB(), ADMIN_EMAIL inside
// configuredAdminEmail(). A deploy missing one of them therefore built fine and
// served the whole public site fine, and only failed when the owner tried to
// sign in — as a generic 500, with the real cause visible only in the server
// log. Two variables were worse than that, because they fail SILENTLY rather
// than loudly:
//
//   - NEXT_PUBLIC_SITE_URL absent → canonicals, OG tags, the sitemap and every
//     link in an email point at http://localhost:3000, baked into the static
//     build. Detected days later, via Search Console.
//   - ADMIN_EMAIL not matching the account in the database → getCurrentAdmin()
//     returns null forever and the owner is told "Incorrect email or password"
//     about a password that is correct.
//
// So the checks run once, at server start, and a bad deploy refuses to serve
// instead of looking healthy.
//
// Zod is already this project's validation layer (lib/zodSchema.ts), so this
// adds no dependency. Deliberately a function rather than an exported `env`
// object: the lazy readers in session.ts, databaseConnection.ts and
// authentication.ts are each correct on their own and already handle their own
// failure, and rewiring the auth and data layer to depend on a new module is
// risk this fix does not need to take. Those checks stay as defence in depth.

const schema = z.object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),

    NEXT_PUBLIC_SITE_URL: z.string().min(1, { error: "NEXT_PUBLIC_SITE_URL is required." }).pipe(
        z.url({ error: "NEXT_PUBLIC_SITE_URL must be an absolute URL, e.g. https://example.com." })
    ),

    MONGODB_URI: z.string().min(1, { error: "MONGODB_URI is required." }),
    MONGODB_DB_NAME: z.string().min(1).optional(),

    ADMIN_EMAIL: z.string().min(1, { error: "ADMIN_EMAIL is required — admin sign-in is disabled without it." }).pipe(
        z.email({ error: "ADMIN_EMAIL must be a valid email address." })
    ),

    // Signs session and challenge tokens. The length floor is the same one
    // secretKey() enforces, so they can never disagree.
    AUTH_SECRET: z.string().min(32, { error: "AUTH_SECRET must be at least 32 characters." }),

    // A trust boundary, not a tuning value — see lib/request.ts.
    TRUSTED_PROXY_HOPS: z.coerce.number().int().min(0).max(5).optional(),

    // Optional here and checked separately below, because mail is required in
    // production but not in development (codes print to the server console).
    NODEMAILER_HOST: z.string().optional(),
    NODEMAILER_PORT: z.coerce.number().int().positive().optional(),
    NODEMAILER_EMAIL: z.string().optional(),
    NODEMAILER_PASSWORD: z.string().optional(),
    LEAD_NOTIFICATION_EMAIL: z.string().optional(),
})

export class EnvironmentError extends Error {
    constructor(problems: string[]) {
        super(
            `Invalid environment configuration:\n${problems.map((problem) => `  • ${problem}`).join("\n")}\n\n` +
                `See .env.example for what each variable is for.`
        )
        this.name = "EnvironmentError"
    }
}

// NEXT_PUBLIC_* values are inlined into the bundle and, because every public
// page is prerendered, baked into the static HTML — so NEXT_PUBLIC_SITE_URL is
// fixed at BUILD time, not at server start. Setting it only in the host's
// runtime environment is too late: the canonical tags, OG tags and sitemap have
// already been written.
//
// That is not hypothetical. The deployed site was serving
// `<link rel="canonical" href="http://localhost:3000"/>` and a sitemap of
// localhost URLs, because .env is gitignored (correctly) and the variable was
// never set in the host's project settings. Validating this only at server
// start would not have caught it, which is why the build is checked too.
const BUILD_TIME_KEYS = ["NEXT_PUBLIC_SITE_URL"] as const

// Only a genuine production deploy gets the strict origin rules (https, not
// localhost, SMTP present).
//
// NODE_ENV is not usable for this: `next build` sets it to "production" even
// for a local production build, including the screenshot workflow in
// CLAUDE.md, which legitimately runs against http://localhost:3000. NEXT_PHASE
// is not usable either — verified that Next has not set it yet when
// next.config.ts is evaluated, so a local build looked like a live deploy and
// failed on its own localhost origin.
//
// So the signal has to be explicit. VERCEL_ENV is set by the host and is
// exactly right; ENFORCE_PRODUCTION_ENV is the opt-in for anywhere else.
function isLiveDeploy(): boolean {
    if (process.env.ENFORCE_PRODUCTION_ENV === "1") return true
    if (process.env.VERCEL_ENV) return process.env.VERCEL_ENV === "production"
    return false
}

function originProblems(siteUrl: string): string[] {
    const problems: string[] = []
    const origin = URL.parse(siteUrl)
    if (!origin) return problems
    if (origin.hostname === "localhost" || origin.hostname === "127.0.0.1") {
        problems.push(
            "NEXT_PUBLIC_SITE_URL still points at localhost — canonical tags, OG tags, the sitemap and the " +
                "'Open in admin' link in lead emails would all be wrong, and they are baked into the static build."
        )
    } else if (origin.protocol !== "https:") {
        problems.push("NEXT_PUBLIC_SITE_URL must use https for a production deploy.")
    }
    return problems
}

// Checks only what is already fixed by the time the bundle is written. Called
// from `register()` during `next build`, so a deploy cannot bake a wrong
// public origin into prerendered HTML.
export function validateBuildEnv(): void {
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL
    const problems: string[] = []

    const parsed = schema.pick({ NEXT_PUBLIC_SITE_URL: true }).safeParse({ NEXT_PUBLIC_SITE_URL: siteUrl })
    if (!parsed.success) {
        problems.push(
            ...parsed.error.issues.map((issue) => `${issue.path.join(".") || "env"}: ${issue.message}`),
            "It must be set at BUILD time (in the host's project settings, not just at runtime): every public " +
                "page is prerendered, so this value is written into the HTML.",
        )
    } else if (isLiveDeploy()) {
        problems.push(...originProblems(parsed.data.NEXT_PUBLIC_SITE_URL))
    }

    if (problems.length) throw new EnvironmentError(problems)
}

// Every runtime problem at once, as both prose (for a log line a human reads)
// and the variable names behind them (for /api/health, which has to say what
// is wrong without ever printing a value).
//
// Split out of validateRuntimeEnv() because a missing runtime secret must be
// REPORTABLE as well as fatal. It used to only be fatal, and in exactly the
// wrong place: see instrumentation.ts.
export type RuntimeEnvReport = { ok: boolean; keys: string[]; problems: string[] }

export function runtimeEnvReport(): RuntimeEnvReport {
    const parsed = schema.safeParse(process.env)
    const keys = new Set<string>()
    const problems: string[] = []

    if (!parsed.success) {
        for (const issue of parsed.error.issues) {
            const key = String(issue.path[0] ?? "env")
            keys.add(key)
            problems.push(`${key}: ${issue.message}`)
        }
    } else if (isLiveDeploy()) {
        const { NODEMAILER_HOST, NODEMAILER_EMAIL, NODEMAILER_PASSWORD, NEXT_PUBLIC_SITE_URL } = parsed.data

        // There is no forgot-password route by design, so mail that does not
        // work means the owner cannot sign in at all.
        if (!NODEMAILER_HOST || !NODEMAILER_EMAIL || !NODEMAILER_PASSWORD) {
            for (const key of ["NODEMAILER_HOST", "NODEMAILER_EMAIL", "NODEMAILER_PASSWORD"] as const) {
                if (!process.env[key]) keys.add(key)
            }
            problems.push(
                "NODEMAILER_HOST, NODEMAILER_EMAIL and NODEMAILER_PASSWORD are all required for a production " +
                    "deploy: admin sign-in codes are emailed, and there is no password-reset route.",
            )
        }

        const origin = originProblems(NEXT_PUBLIC_SITE_URL)
        if (origin.length) keys.add("NEXT_PUBLIC_SITE_URL")
        problems.push(...origin)
    }

    return { ok: problems.length === 0, keys: [...keys], problems }
}

// Checks everything, including the secrets a build has no reason to hold.
// Throws EnvironmentError listing every problem at once, so one restart tells
// you all of them rather than one variable per attempt.
//
// Still the right behaviour for a developer's machine and for the admin CLI.
// It is NOT the right behaviour for a running deploy — see instrumentation.ts.
export function validateRuntimeEnv(): void {
    const { ok, problems } = runtimeEnvReport()
    if (!ok) throw new EnvironmentError(problems)
}

// Back-compat alias for the common case (server start).
export const validateEnv = validateRuntimeEnv

export const BUILD_TIME_ENV_KEYS: readonly string[] = BUILD_TIME_KEYS
