import "server-only"

// One line of JSON per event, so a log aggregator can filter and alert on
// fields instead of grepping prose.
//
// The whole application had 11 console.* calls and nothing else: no structured
// logs, no request ids, no error tracking. The 3 AM version of that is the
// owner reporting "the contact form is broken", and all you have is a browser
// toast plus `[api] MongoServerSelectionError <message>` with no timestamp
// correlation, no indication of how many visitors were affected and no way to
// tell an Atlas IP-allowlist change from a connection-pool exhaustion.
//
// Deliberately tiny and dependency-free. A logging library would be more
// machinery than a one-person portfolio needs, and this keeps the output
// shape stable if one is adopted later.
//
// NEVER pass a password, OTP code, session token, cookie or raw IP address.
// Leads already store only hashIp(); that invariant has to hold in logs too,
// or the logs become the thing leaking the data the database was careful not
// to keep.

type Level = "debug" | "info" | "warn" | "error"

export type LogFields = Record<string, string | number | boolean | null | undefined>

function emit(level: Level, event: string, fields: LogFields = {}, error?: unknown) {
    const entry: Record<string, unknown> = {
        level,
        event,
        time: new Date().toISOString(),
        ...fields,
    }

    if (error instanceof Error) {
        entry.errorName = error.name
        entry.errorMessage = error.message
        // Bounded: a stack is for orientation, not an archive, and oversized
        // log lines get truncated or dropped by most collectors.
        if (error.stack) entry.stack = error.stack.slice(0, 2000)
        // Next tags server errors with a digest; it is the only way to tie a
        // user-facing "something went wrong" screen to a server log line.
        if ("digest" in error && typeof error.digest === "string") entry.digest = error.digest
    } else if (error !== undefined) {
        entry.errorMessage = String(error).slice(0, 500)
    }

    const line = JSON.stringify(entry)
    if (level === "error") console.error(line)
    else if (level === "warn") console.warn(line)
    else console.log(line)
}

export const log = {
    debug: (event: string, fields?: LogFields) => emit("debug", event, fields),
    info: (event: string, fields?: LogFields) => emit("info", event, fields),
    warn: (event: string, fields?: LogFields, error?: unknown) => emit("warn", event, fields, error),
    error: (event: string, fields?: LogFields, error?: unknown) => emit("error", event, fields, error),
}
