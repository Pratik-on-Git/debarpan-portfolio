// Canonical catalog of HTTP error states used across the portfolio, admin
// portal, auth flow, and API error handling. Pure module (no React or
// server-only imports) so server components, client boundaries, and tests can
// share one source of truth.

export type HttpErrorCode = 400 | 401 | 403 | 404 | 405 | 408 | 409 | 410 | 413 | 429 | 500 | 502 | 503 | 504

export type HttpStatusMeta = {
    code: HttpErrorCode
    label: string
    titleLead: string
    titleAccent: string
    description: string
    retryable: boolean
    tone: "cool" | "warm"
}

export const HTTP_STATUS_CATALOG: Record<HttpErrorCode, HttpStatusMeta> = {
    400: {
        code: 400,
        label: "Bad request",
        titleLead: "That request couldn't be ",
        titleAccent: "understood.",
        description: "The URL or parameters look malformed. Check the address and try again.",
        retryable: false,
        tone: "cool",
    },
    401: {
        code: 401,
        label: "Unauthorized",
        titleLead: "Sign in ",
        titleAccent: "required.",
        description: "You need an active session to open this page. Sign in and you'll be sent right back.",
        retryable: false,
        tone: "cool",
    },
    403: {
        code: 403,
        label: "Forbidden",
        titleLead: "Access ",
        titleAccent: "denied.",
        description: "You don't have permission to view this resource.",
        retryable: false,
        tone: "warm",
    },
    404: {
        code: 404,
        label: "Not found",
        titleLead: "This page doesn't ",
        titleAccent: "exist.",
        description: "It may have moved or been removed. Try one of these instead.",
        retryable: false,
        tone: "cool",
    },
    405: {
        code: 405,
        label: "Method not allowed",
        titleLead: "Method not ",
        titleAccent: "allowed.",
        description: "This endpoint doesn't accept the requested HTTP method.",
        retryable: false,
        tone: "cool",
    },
    408: {
        code: 408,
        label: "Request timeout",
        titleLead: "That took too ",
        titleAccent: "long.",
        description: "The request timed out before finishing. Give it another try.",
        retryable: true,
        tone: "warm",
    },
    409: {
        code: 409,
        label: "Conflict",
        titleLead: "Something changed ",
        titleAccent: "meanwhile.",
        description: "This resource was updated elsewhere. Reload the latest version and try again.",
        retryable: true,
        tone: "warm",
    },
    410: {
        code: 410,
        label: "Gone",
        titleLead: "No longer ",
        titleAccent: "available.",
        description: "This link or verification step has expired and can't be reused.",
        retryable: false,
        tone: "cool",
    },
    413: {
        code: 413,
        label: "Payload too large",
        titleLead: "Request is too ",
        titleAccent: "large.",
        description: "The submitted data exceeds the allowed size limit.",
        retryable: false,
        tone: "cool",
    },
    429: {
        code: 429,
        label: "Too many requests",
        titleLead: "Slow down a ",
        titleAccent: "moment.",
        description: "Too many requests arrived in a short window. Wait a little while and try again.",
        retryable: true,
        tone: "warm",
    },
    500: {
        code: 500,
        label: "Internal server error",
        titleLead: "Something went ",
        titleAccent: "wrong.",
        description: "An unexpected error occurred on our side. Please try again, or come back in a little while.",
        retryable: true,
        tone: "warm",
    },
    502: {
        code: 502,
        label: "Bad gateway",
        titleLead: "Upstream ",
        titleAccent: "hiccup.",
        description: "A server upstream returned an invalid response. Please try again in a moment.",
        retryable: true,
        tone: "warm",
    },
    503: {
        code: 503,
        label: "Service unavailable",
        titleLead: "Temporarily ",
        titleAccent: "unavailable.",
        description: "The service is momentarily unavailable or under maintenance. Please try again shortly.",
        retryable: true,
        tone: "warm",
    },
    504: {
        code: 504,
        label: "Gateway timeout",
        titleLead: "The server timed ",
        titleAccent: "out.",
        description: "The server took too long to respond. Please try again in a moment.",
        retryable: true,
        tone: "warm",
    },
}

const KNOWN_CODES = new Set<number>(Object.keys(HTTP_STATUS_CATALOG).map(Number))

export function isKnownHttpStatus(code: number): code is HttpErrorCode {
    return KNOWN_CODES.has(code)
}

export function getHttpStatusMeta(code: number, fallback: HttpErrorCode = 500): HttpStatusMeta {
    if (isKnownHttpStatus(code)) return HTTP_STATUS_CATALOG[code]
    if (code >= 400 && code < 500) return HTTP_STATUS_CATALOG[400]
    if (code >= 500 && code < 600) return HTTP_STATUS_CATALOG[500]
    return HTTP_STATUS_CATALOG[fallback]
}

// Extracts an HTTP status code from Next.js HTTP error fallbacks, ApiError-like
// objects, or standard Response-like error shapes. Defaults to `fallback` (500).
export function resolveHttpStatus(error: unknown, fallback: HttpErrorCode = 500): HttpStatusMeta {
    if (error && typeof error === "object") {
        const record = error as { status?: unknown; statusCode?: unknown; digest?: unknown; message?: unknown }
        for (const candidate of [record.status, record.statusCode]) {
            if (typeof candidate === "number" && Number.isInteger(candidate) && candidate >= 400 && candidate < 600) {
                return getHttpStatusMeta(candidate, fallback)
            }
        }
        for (const text of [record.digest, record.message]) {
            if (typeof text !== "string") continue
            const fallbackMatch = /NEXT_HTTP_ERROR_FALLBACK;(\d{3})/.exec(text)
            if (fallbackMatch) {
                return getHttpStatusMeta(Number.parseInt(fallbackMatch[1], 10), fallback)
            }
            if (text.includes("NEXT_NOT_FOUND")) {
                return HTTP_STATUS_CATALOG[404]
            }
        }
    }
    return HTTP_STATUS_CATALOG[fallback]
}

// Database errors that mean "try again shortly", not "your request was wrong":
// the server is fine, it just cannot reach MongoDB. They map to 503 with a
// Retry-After rather than a 500.
//
// Both the driver-level names and the Mongoose-level wrappers are listed.
// Mongoose 9 re-throws a connection failure as MongooseServerSelectionError —
// note the double "o" — so a list carrying only the driver's
// MongoServerSelectionError made the 503 path unreachable in practice: an
// unreachable database produced a generic 500 with no Retry-After, while
// /api/health correctly reported "degraded" at the same moment.
//
// Every name here is verified against the installed packages
// (node_modules/mongodb/lib/error.js, node_modules/mongoose/lib/error/).
const SERVICE_UNAVAILABLE_ERROR_NAMES: ReadonlySet<string> = new Set([
    "MongoServerSelectionError",
    "MongooseServerSelectionError",
    "MongoNetworkError",
    "MongoNetworkTimeoutError",
    "MongoWaitQueueTimeoutError",
    "MongoTopologyClosedError",
    "MongoNotConnectedError",
])

// A missing MONGODB_URI counts too: the cause is configuration, but the
// honest answer to the caller is still "this service cannot serve you now".
const MISSING_URI_MARKER = "MONGODB_URI is not set"

export function isServiceUnavailableError(error: unknown): boolean {
    if (!error || typeof error !== "object") return false
    const { name, message } = error as { name?: unknown; message?: unknown }
    if (typeof name === "string" && SERVICE_UNAVAILABLE_ERROR_NAMES.has(name)) return true
    return typeof message === "string" && message.includes(MISSING_URI_MARKER)
}

// Human-friendly fallback message when a fetch fails without a JSON envelope
// (e.g. a reverse proxy 502/503/504 HTML page or a framework 405).
export function defaultStatusMessage(status: number): string {
    switch (status) {
        case 400:
            return "The request was invalid. Please check your input and try again."
        case 401:
            return "Your session has ended. Please sign in again."
        case 403:
            return "You don't have permission to perform this action."
        case 404:
            return "The requested resource wasn't found."
        case 405:
            return "This request method isn't allowed."
        case 408:
        case 504:
            return "The server took too long to respond. Please try again."
        case 409:
            return "This record changed elsewhere. Reload and try again."
        case 413:
            return "The request payload is too large."
        case 429:
            return "Too many requests. Please wait a moment and try again."
        case 502:
        case 503:
            return "The service is temporarily unavailable. Please try again shortly."
        default:
            return status >= 500 ? "Something went wrong on our side. Please try again." : `Request failed (${status}).`
    }
}
