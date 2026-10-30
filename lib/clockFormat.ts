// Formatting for the live mock-up clocks (status bars, macOS menu bar).
// Pure module: unit tests import it directly.

export type ClockFormat = "status" | "menuTime" | "menuDate"

const formatters = new Map<string, Intl.DateTimeFormat>()

function formatter(format: ClockFormat, timeZone?: string) {
    const key = `${format}|${timeZone ?? ""}`
    let cached = formatters.get(key)
    if (!cached) {
        const options: Intl.DateTimeFormatOptions =
            format === "menuDate"
                ? { weekday: "short", month: "short", day: "numeric" } // "Mon Jun 22"
                : { hour: "numeric", minute: "2-digit", hour12: true } // "9:41 AM"
        try {
            cached = new Intl.DateTimeFormat("en-US", { ...options, timeZone })
        } catch {
            // Unknown time zone in content: fall back to the viewer's own
            // rather than breaking the page.
            cached = new Intl.DateTimeFormat("en-US", options)
        }
        formatters.set(key, cached)
    }
    return cached
}

// "status" is the iPhone status-bar style: 12-hour, no AM/PM ("9:41").
export function formatClock(date: Date, format: ClockFormat, timeZone?: string): string {
    const parts = formatter(format, timeZone).formatToParts(date)
    if (format === "menuDate") return parts.map((part) => part.value).join("").replace(/,/g, "")
    if (format === "menuTime") return parts.map((part) => part.value).join("").replace(/ /g, " ")
    return parts
        .filter((part) => part.type === "hour" || part.type === "minute" || (part.type === "literal" && part.value.includes(":")))
        .map((part) => part.value)
        .join("")
}
