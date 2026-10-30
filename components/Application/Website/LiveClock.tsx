"use client"

import { useSyncExternalStore } from "react"
import { formatClock, type ClockFormat } from "@/lib/clockFormat"
import { getClockServerSnapshot, getClockSnapshot, subscribeClock } from "@/lib/liveClock"

type LiveClockProps = {
    format: ClockFormat
    // Shown in the static HTML and until the visitor's clock is known
    // (the design's value, e.g. "9:41").
    fallback: string
    // IANA zone (e.g. "Asia/Kolkata"); omitted = the visitor's local time.
    timeZone?: string
    className?: string
}

// The real current time inside a mock-up (status bar, menu bar). Ticks on
// minute boundaries from one shared timer (lib/liveClock.ts).
export default function LiveClock({ format, fallback, timeZone, className }: LiveClockProps) {
    const now = useSyncExternalStore(subscribeClock, getClockSnapshot, getClockServerSnapshot)

    if (now === null) return <span className={className}>{fallback}</span>

    const date = new Date(now)
    return (
        <time dateTime={date.toISOString()} className={className}>
            {formatClock(date, format, timeZone)}
        </time>
    )
}
