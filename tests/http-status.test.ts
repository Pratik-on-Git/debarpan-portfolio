import test from "node:test"
import assert from "node:assert/strict"
import { HTTP_STATUS_CATALOG, defaultStatusMessage, getHttpStatusMeta, resolveHttpStatus } from "../lib/httpStatus.ts"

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
