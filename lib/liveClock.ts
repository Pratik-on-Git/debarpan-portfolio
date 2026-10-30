"use client"

// One shared minute clock for every live mock-up clock on the page, read with
// useSyncExternalStore:
//   - Server render and hydration get `null` → components show the design's
//     static "9:41" (no Date on the server: it would block prerendering under
//     Cache Components, and couldn't match the visitor's clock anyway).
//   - A single timer re-arms itself for the next minute boundary on every
//     tick (no setInterval drift), and recomputes from a fresh Date each time,
//     so system clock / DST changes are picked up.
//   - Background tabs throttle timers, so the clock catches up the moment the
//     tab is visible or focused again.
//   - The timer and listeners exist only while at least one clock is mounted.

const MINUTE = 60_000

let current: number | null = null // minute-floored epoch ms
let timer: ReturnType<typeof setTimeout> | undefined
const listeners = new Set<() => void>()

const floorToMinute = (ms: number) => Math.floor(ms / MINUTE) * MINUTE

function update() {
    const next = floorToMinute(Date.now())
    if (next !== current) {
        current = next
        for (const listener of listeners) listener()
    }
}

function schedule() {
    clearTimeout(timer)
    // +25ms so the callback lands just after the boundary, never just before.
    timer = setTimeout(() => {
        update()
        schedule()
    }, MINUTE - (Date.now() % MINUTE) + 25)
}

function resync() {
    if (document.visibilityState === "hidden") return
    update()
    schedule()
}

export function subscribeClock(listener: () => void) {
    listeners.add(listener)
    if (listeners.size === 1) {
        update()
        schedule()
        document.addEventListener("visibilitychange", resync)
        window.addEventListener("focus", resync)
    }
    return () => {
        listeners.delete(listener)
        if (listeners.size === 0) {
            clearTimeout(timer)
            document.removeEventListener("visibilitychange", resync)
            window.removeEventListener("focus", resync)
            current = null
        }
    }
}

export const getClockSnapshot = () => current
export const getClockServerSnapshot = () => null
