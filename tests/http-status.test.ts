import test from "node:test"
import assert from "node:assert/strict"
import {
    HTTP_STATUS_CATALOG,
    defaultStatusMessage,
    getHttpStatusMeta,
    isServiceUnavailableError,
    resolveHttpStatus,
} from "../lib/httpStatus.ts"

test("catalog covers standard client and server HTTP error codes", () => {
    for (const code of [400, 401, 403, 404, 405, 408, 409, 410, 413, 429, 500, 502, 503, 504] as const) {
        assert.equal(HTTP_STATUS_CATALOG[code].code, code)
        assert.ok(HTTP_STATUS_CATALOG[code].label.length > 0)
        assert.ok(HTTP_STATUS_CATALOG[code].description.length > 0)
    }
})

test("getHttpStatusMeta falls back by class for uncommon 4xx/5xx codes", () => {
    assert.equal(getHttpStatusMeta(418).code, 400)
    assert.equal(getHttpStatusMeta(507).code, 500)
    assert.equal(getHttpStatusMeta(200, 500).code, 500)
})

test("resolveHttpStatus extracts numeric status, statusCode, and Next.js fallback digests", () => {
    assert.equal(resolveHttpStatus({ status: 429 }).code, 429)
    assert.equal(resolveHttpStatus({ statusCode: 503 }).code, 503)
    assert.equal(resolveHttpStatus({ digest: "NEXT_HTTP_ERROR_FALLBACK;403" }).code, 403)
    assert.equal(resolveHttpStatus({ digest: "NEXT_HTTP_ERROR_FALLBACK;401" }).code, 401)
    assert.equal(resolveHttpStatus({ message: "NEXT_NOT_FOUND" }).code, 404)
    assert.equal(resolveHttpStatus(new Error("boom")).code, 500)
    assert.equal(resolveHttpStatus(null).code, 500)
})

test("defaultStatusMessage returns readable messages across standard codes", () => {
    for (const code of [400, 401, 403, 404, 405, 408, 409, 413, 429, 500, 502, 503, 504]) {
        const msg = defaultStatusMessage(code)
        assert.ok(msg.length > 10, `expected descriptive message for ${code}`)
        assert.doesNotMatch(msg, /Request failed/)
    }
})

test("database connection failures are 503-worthy, under driver AND mongoose names", () => {
    // The bug this guards: only the driver-level name was listed, but Mongoose 9
    // re-throws connection failures with its own wrapper name (double "o"), so an
    // unreachable database produced a generic 500 with no Retry-After while
    // /api/health reported "degraded" at the same moment.
    const unavailable = [
        "MongoServerSelectionError",
        "MongooseServerSelectionError",
        "MongoNetworkError",
        "MongoNetworkTimeoutError",
        "MongoWaitQueueTimeoutError",
        "MongoTopologyClosedError",
        "MongoNotConnectedError",
    ]
    for (const name of unavailable) {
        const error = Object.assign(new Error("connect ECONNREFUSED"), { name })
        assert.equal(isServiceUnavailableError(error), true, `${name} should map to 503`)
    }

    // A missing connection string is configuration, but the caller still cannot
    // be served right now.
    assert.equal(isServiceUnavailableError(new Error("MONGODB_URI is not set.")), true)
})

test("ordinary errors are not mistaken for an unreachable database", () => {
    const named = (name: string, message = "boom") => Object.assign(new Error(message), { name })

    // A real 500, a validation failure and a duplicate key must all stay as they are.
    assert.equal(isServiceUnavailableError(named("TypeError")), false)
    assert.equal(isServiceUnavailableError(named("ValidationError")), false)
    assert.equal(isServiceUnavailableError(named("CastError")), false)
    assert.equal(isServiceUnavailableError(Object.assign(new Error("dup"), { code: 11000 })), false)

    // A name that merely looks related must not match: the set is exact, so a
    // future driver rename shows up as a failing test rather than a silent 500.
    assert.equal(isServiceUnavailableError(named("MongoError")), false)
    assert.equal(isServiceUnavailableError(named("MongoServerError")), false)

    // Non-objects must not throw.
    for (const value of [null, undefined, "MongoNetworkError", 503, {}]) {
        assert.equal(isServiceUnavailableError(value), false)
    }
})
