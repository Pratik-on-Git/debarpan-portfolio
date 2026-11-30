"use client"

// Light / dark mode for the public site (the header toggle). The admin
// portal and sign-in are always light, so the theme is written as
// `data-pf-theme` on <html> and every portfolio rule in app/globals.css is
// scoped to `[data-pf-theme] [data-site="portfolio"]`.
//
// State is read with useSyncExternalStore, as the layout grid used to be:
//   - the server render (and hydration) say "dark", the design's own look,
//     which is also what the page shows without JS;
//   - the toggle and anything else reading the theme stay in sync without a
//     context provider;
//   - other open tabs follow along through the `storage` event.
//
// Without a stored choice the visitor's own `prefers-color-scheme` wins and
// keeps winning as they change it; the first toggle pins the site to one
// theme until they clear it.

export type Theme = "light" | "dark"

export const THEME_KEY = "dp:theme"
const EVENT = "dp:theme-change"
// How long the cross-fade in globals.css lasts (html[data-pf-switching]).
const SWITCH_MS = 320

let switchTimer: ReturnType<typeof setTimeout> | undefined

// The same resolution the inline script in app/layout.tsx runs before the
// first paint — kept in one shape so the two can never disagree.
function resolve(): Theme {
    try {
        const stored = localStorage.getItem(THEME_KEY)
        if (stored === "light" || stored === "dark") return stored
    } catch {
        // Storage blocked (privacy mode): fall through to the system setting.
    }
    return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark"
}

// The document is the single source of truth: the inline script sets the
// attribute before anything renders, so reading it back needs no second
// resolution pass and can never fight the painted page.
function current(): Theme {
    return document.documentElement.dataset.pfTheme === "light" ? "light" : "dark"
}

function apply(theme: Theme, animate: boolean) {
    const root = document.documentElement
    if (root.dataset.pfTheme === theme) return

    if (animate) {
        root.setAttribute("data-pf-switching", "")
        clearTimeout(switchTimer)
        switchTimer = setTimeout(() => root.removeAttribute("data-pf-switching"), SWITCH_MS)
    }
    root.dataset.pfTheme = theme
    // Keep the browser chrome (address bar, PWA shell) on the same canvas.
    document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.setAttribute("content", theme === "light" ? "#ffffff" : "#000000")
    window.dispatchEvent(new Event(EVENT))
}

export function subscribeTheme(onChange: () => void) {
    const media = window.matchMedia("(prefers-color-scheme: light)")

    // Another tab stored a choice (or cleared one): re-resolve and follow.
    const onStorage = (event: StorageEvent) => {
        if (event.key !== THEME_KEY) return
        apply(resolve(), true)
        onChange()
    }
    // The system flipped: only follow it while nothing is stored here.
    const onSystem = () => {
        apply(resolve(), true)
        onChange()
    }

    window.addEventListener(EVENT, onChange)
    window.addEventListener("storage", onStorage)
    media.addEventListener("change", onSystem)
    return () => {
        window.removeEventListener(EVENT, onChange)
        window.removeEventListener("storage", onStorage)
        media.removeEventListener("change", onSystem)
    }
}

export const getThemeSnapshot = current
export const getThemeServerSnapshot = (): Theme => "dark"

// React's Strict Mode remounts once in development and resets <html> to the
// attributes it owns from JSX, wiping the one the inline script set. Calling
// this in a layout effect puts it back before paint; in production it finds
// the attribute already correct and does nothing.
export function restoreTheme() {
    apply(resolve(), false)
}

export function setTheme(theme: Theme) {
    try {
        localStorage.setItem(THEME_KEY, theme)
    } catch {
        // Storage unavailable: the choice holds for this page only.
    }
    apply(theme, true)
}
