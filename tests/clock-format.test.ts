import test from "node:test"
import assert from "node:assert/strict"
import { formatClock } from "../lib/clockFormat.ts"

// Mon 22 Jun 2026, 09:41 UTC
const date = new Date(Date.UTC(2026, 5, 22, 9, 41))

test("status bar style is 12-hour without AM/PM", () => {
    assert.equal(formatClock(date, "status", "UTC"), "9:41")
    assert.equal(formatClock(new Date(Date.UTC(2026, 5, 22, 21, 5)), "status", "UTC"), "9:05")
})

test("midnight and noon read 12, not 0", () => {
    assert.equal(formatClock(new Date(Date.UTC(2026, 5, 22, 0, 7)), "status", "UTC"), "12:07")
    assert.equal(formatClock(new Date(Date.UTC(2026, 5, 22, 12, 0)), "status", "UTC"), "12:00")
})

test("menu bar formats match the design", () => {
    assert.equal(formatClock(date, "menuDate", "UTC"), "Mon Jun 22")
    assert.equal(formatClock(date, "menuTime", "UTC"), "9:41 AM")
})

test("a configured time zone is applied (Kolkata is UTC+5:30)", () => {
    assert.equal(formatClock(date, "status", "Asia/Kolkata"), "3:11")
    assert.equal(formatClock(date, "menuTime", "Asia/Kolkata"), "3:11 PM")
    // Late UTC evening is already the next day in Kolkata.
    assert.equal(formatClock(new Date(Date.UTC(2026, 5, 22, 20, 0)), "menuDate", "Asia/Kolkata"), "Tue Jun 23")
})

test("an invalid time zone falls back instead of throwing", () => {
    assert.doesNotThrow(() => formatClock(date, "status", "Not/AZone"))
    assert.match(formatClock(date, "status", "Not/AZone"), /^\d{1,2}:\d{2}$/)
})
