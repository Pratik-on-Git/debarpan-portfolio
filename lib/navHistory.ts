// Remembers the previous in-app location so a back control can show where it
// leads and behave like the browser's back button. One module-level record,
// fed by RouteHistoryTracker (mounted once in the website layout) on every
// client navigation and read by BackLink through useSyncExternalStore.
//
// `current`/`previous` are plain pathnames (usePathname, no query). The module
// is re-evaluated on a full document load, so `previous` starts null on a
// direct entry (opening a case study in a fresh tab) — exactly when there is
// no in-app page to go back to, and the control falls back to its parent.

let current: string | null = null
let previous: string | null = null
const listeners = new Set<() => void>()

// Records a navigation. The page we were on becomes the one "back" returns to;
// a repeat of the same path (a hash/query-only change) is ignored so it never
// shadows the real previous page.
export function recordLocation(path: string) {
    if (path === current) return
    previous = current
    current = path
    for (const listener of listeners) listener()
}

// Stable snapshots for useSyncExternalStore: the client reads the live record,
// the server (and first hydration frame) sees no history yet.
export function getPreviousLocation() {
    return previous
}

export function getServerPreviousLocation(): string | null {
    return null
}

export function subscribePreviousLocation(listener: () => void) {
    listeners.add(listener)
    return () => {
        listeners.delete(listener)
    }
}
