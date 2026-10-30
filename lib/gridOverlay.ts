"use client"

// "Grid Off / On" toggle in the header: shows the layout grid over the page,
// a designer's-portfolio detail. State lives in localStorage and is read with
// useSyncExternalStore, so:
//   - the server render (and hydration) always say "off" — no mismatch;
//   - every toggle and the overlay stay in sync without a context provider;
//   - other open tabs follow along through the `storage` event.

const KEY = "dp:grid-overlay"
const EVENT = "dp:grid-overlay-change"

export function subscribeGrid(onChange: () => void) {
    const onStorage = (event: StorageEvent) => {
        if (event.key === KEY) onChange()
    }
    window.addEventListener(EVENT, onChange)
    window.addEventListener("storage", onStorage)
    return () => {
        window.removeEventListener(EVENT, onChange)
        window.removeEventListener("storage", onStorage)
    }
}

export function getGridSnapshot() {
    try {
        return localStorage.getItem(KEY) === "on"
    } catch {
        return false // storage blocked (privacy mode): grid just stays off
    }
}

export const getGridServerSnapshot = () => false

export function setGrid(on: boolean) {
    try {
        if (on) localStorage.setItem(KEY, "on")
        else localStorage.removeItem(KEY)
    } catch {
        // Storage unavailable: nothing to persist, and the snapshot stays off.
    }
    window.dispatchEvent(new Event(EVENT))
}
