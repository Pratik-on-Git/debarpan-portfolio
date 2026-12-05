import { unstable_rethrow } from "next/navigation"
import { NextResponse } from "next/server"
import type { ZodError } from "zod"
import { log } from "@/lib/logger"

// One JSON envelope for every API route: { success, statusCode, message, data }.
// Unlike EnergyFlow's older routes, the HTTP status always matches statusCode,
// so fetch callers can rely on response.ok as well as `success`.
export function response<T = unknown>(
    success: boolean,
    statusCode: number,
    message: string,
    data: T | Record<string, never> = {},
    init: ResponseInit = {}
) {
    return NextResponse.json(
        { success, statusCode, message, data },
        { ...init, status: init.status ?? statusCode }
    )
}

// First human-readable issue from a Zod error, plus a field → message map the
// client can show next to inputs.
export function zodIssues(error: ZodError) {
    const fields: Record<string, string> = {}
    for (const issue of error.issues) {
        const key = issue.path.join(".") || "_"
        if (!fields[key]) fields[key] = issue.message
    }
    return { message: error.issues[0]?.message ?? "Invalid or missing fields.", fields }
}

export function validationError(error: ZodError) {
    const { message, fields } = zodIssues(error)
    return response(false, 400, message, { fields })
}

type MongoLikeError = { code?: number; keyPattern?: Record<string, unknown>; message?: string; name?: string }

const SERVICE_UNAVAILABLE_ERRORS = new Set([
    "MongoServerSelectionError",
    "MongoNetworkError",
    "MongoNetworkTimeoutError",
    "MongoWaitQueueTimeoutError",
])

// Last-resort handler. Raw errors (stack traces, connection strings, query
// shapes) are only returned in development.
export function catchError(error: unknown, customMessage?: string) {
    // Next's own control-flow errors (prerender bail-outs, redirect, notFound)
    // must keep propagating, not become a 500 JSON body.
    unstable_rethrow(error)
    const err = (error ?? {}) as MongoLikeError
    log.error("api.unhandled", {}, error)

    if (err.code === 11000) {
        const keys = Object.keys(err.keyPattern ?? {}).join(", ")
        return response(false, 409, `A record with the same ${keys || "value"} already exists.`)
    }

    const isDev = process.env.NODE_ENV === "development"

    if (
        (err.name && SERVICE_UNAVAILABLE_ERRORS.has(err.name)) ||
        (typeof err.message === "string" && err.message.includes("MONGODB_URI is not set"))
    ) {
        return response(
            false,
            503,
            isDev ? (err.message ?? String(error)) : "Service is temporarily unavailable. Please try again shortly.",
            {},
            { headers: { "Retry-After": "30" } }
        )
    }

    if (err.name === "ValidationError" || err.name === "CastError") {
        return response(false, 400, isDev ? (err.message ?? String(error)) : "Invalid request parameters.")
    }

    return response(false, 500, isDev ? (err.message ?? String(error)) : customMessage || "Something went wrong. Please try again.")
}

// Escape user text before it goes into a MongoDB $regex: raw "(" or "*" would
// throw or open a ReDoS vector.
export const escapeRegex = (value = "") => String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

export async function readJson(request: Request): Promise<unknown> {
    try {
        return await request.json()
    } catch {
        return null
    }
}

export type JsonBodyResult =
    | { ok: true; data: unknown }
    | { ok: false; res: ReturnType<typeof response> }

// Strict JSON body reader with byte-limit enforcement (guards chunked requests
// without a Content-Length header) and distinct 400/413 responses.
export async function readJsonBody(request: Request, maxBytes = 64 * 1024): Promise<JsonBodyResult> {
    const contentLength = Number(request.headers.get("content-length") || 0)
    if (Number.isFinite(contentLength) && contentLength > maxBytes) {
        return { ok: false, res: response(false, 413, "Request payload is too large.") }
    }

    let raw: string
    try {
        raw = await request.text()
    } catch {
        return { ok: false, res: response(false, 400, "Could not read request body.") }
    }

    if (Buffer.byteLength(raw, "utf8") > maxBytes) {
        return { ok: false, res: response(false, 413, "Request payload is too large.") }
    }

    if (!raw.trim()) {
        return { ok: false, res: response(false, 400, "Request body is required.") }
    }

    try {
        return { ok: true, data: JSON.parse(raw) as unknown }
    } catch {
        return { ok: false, res: response(false, 400, "Malformed JSON in request body.") }
    }
}
