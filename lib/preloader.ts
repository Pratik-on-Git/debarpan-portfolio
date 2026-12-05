// The first-visit loader (components/Application/Website/Preloader.tsx):
// when it plays, and how the rest of the site waits for it.
//
// Who sees it: the first full page load of a portfolio page in a browsing
// session (per tab: sessionStorage). Reloads, client navigations and later
// visits in the same tab go straight to the page. Never on the admin portal
// or sign-in, never with reduced motion, never without JS (the page is simply
// there), and never when storage is blocked.
//
// How it is decided: PRELOAD_SCRIPT runs inline in <head> before the first
// paint, like the theme script beside it, so the curtain is already up when
// the page first paints instead of flashing the page and then covering it.
// It marks <html data-pf-preload> and `window.__dpPreload = "on"`. While the
// attribute is on, app/globals.css ("Preloader"):
//   - shows the loader (it is display: none otherwise),
//   - holds every first-paint animation of the page at its start
//     (animation-play-state: paused), so the hero's rack focus and line
//     rises play as the curtain opens, not unseen behind it,
//   - locks page scroll (LenisProvider's ScrollLockSync stops Lenis).
// RevealController also holds its scroll reveals until the end event.
//
// `window.__dpPreload` is the source of truth, not the attribute: React's
// development remount resets <html> to its own attributes (see restoreTheme
// in lib/theme.ts), and the loader puts the attribute back from the flag.
//
// Where the curtain opens: always the very top of the page — the loader is
// the page's opening, so what follows it is the page's start. Three things
// would otherwise move it while the curtain is up, or right after:
//   - a `#hash` in the URL (a local-nav click before a reload, a shared
//     link): the script drops it from the URL before the body is parsed, so
//     neither the browser's fragment scroll nor anything else can follow it;
//   - the browser restoring the last scroll position on a reload: the
//     script sets `history.scrollRestoration = "manual"` (endPreload() hands
//     the old mode back), and settleScroll() puts the page at the top under
//     the curtain, after fonts and images have moved things;
//   - Chrome restoring late anyway, once the page has fully loaded — which
//     on a slow connection is after the curtain has opened (MAX_MS caps the
//     loader): guardScrollTop() resets any scroll the visitor did not make,
//     from the moment the loader mounts until the page has loaded and the
//     curtain has opened, plus GUARD_MS. The visitor's first wheel, touch,
//     key or click once the page is theirs ends the guard at once.
//
// Two safety nets in the script, so the page can never stay covered:
//   - no loader in the document once it has parsed (the root 404, which sits
//     outside the website layout) → release at DOMContentLoaded;
//   - the loader's JS never takes over (a chunk failed) → release after
//     SAFETY_MS. Once it has taken over (`__dpPreloadOwned`) it caps itself.

export const PRELOAD_ATTR = "data-pf-preload"
export const PRELOAD_KEY = "dp:intro"
export const PRELOAD_END_EVENT = "dp:preload-end"
const SAFETY_MS = 10000
const GUARD_MS = 1500

declare global {
    interface Window {
        __dpPreload?: "on" | "off"
        __dpPreloadOwned?: boolean
        // history.scrollRestoration as it was before the loader took it over.
        __dpScrollRestoration?: ScrollRestoration
    }
}

export const isPreloading = () => typeof window !== "undefined" && window.__dpPreload === "on"

// Calls `callback` once the curtain starts to open (at once if it is not up).
// Returns an unsubscribe.
export function whenPreloadEnds(callback: () => void) {
    if (!isPreloading()) {
        callback()
        return () => {}
    }
    window.addEventListener(PRELOAD_END_EVENT, callback, { once: true })
    return () => window.removeEventListener(PRELOAD_END_EVENT, callback)
}

// Puts the page at the very top, where the curtain opens. Programmatic
// scrolling still works while the page is locked; Lenis re-reads the
// position when it starts again.
export function settleScroll() {
    if (window.scrollX !== 0 || window.scrollY !== 0) window.scrollTo(0, 0)
}

// Holds the page at the top against scrolls nobody asked for (see above).
// A scroll event is dispatched before the frame is painted, so resetting it
// there means the jump is never seen. Runs once per page load.
let guarding = false
const INTENT_EVENTS = ["wheel", "touchstart", "keydown", "pointerdown"] as const

export function guardScrollTop() {
    if (guarding) return
    guarding = true

    let done = false
    let pending = 2 // window load + the curtain opening
    let timer = 0

    const onScroll = () => settleScroll()
    // Input while the curtain is up is blocked anyway; only once the page is
    // the visitor's does their own scrolling end the guard.
    const onIntent = () => {
        if (window.__dpPreload !== "on") stop()
    }
    const stop = () => {
        if (done) return
        done = true
        clearTimeout(timer)
        window.removeEventListener("scroll", onScroll)
        for (const type of INTENT_EVENTS) window.removeEventListener(type, onIntent, true)
    }
    const settled = () => {
        if (--pending === 0) timer = window.setTimeout(stop, GUARD_MS)
    }

    window.addEventListener("scroll", onScroll, { passive: true })
    for (const type of INTENT_EVENTS) window.addEventListener(type, onIntent, { passive: true, capture: true })
    if (document.readyState === "complete") settled()
    else window.addEventListener("load", settled, { once: true })
    whenPreloadEnds(settled)
}

// Hands the page back: first-paint animations resume, scroll unlocks, held
// reveals run, and the browser's scroll restoration is back as it was (for
// back/forward later). Idempotent.
export function endPreload() {
    if (window.__dpPreload !== "on") return
    window.__dpPreload = "off"
    try {
        if (window.__dpScrollRestoration) history.scrollRestoration = window.__dpScrollRestoration
    } catch {
        // Not settable here: nothing was changed either.
    }
    document.documentElement.removeAttribute(PRELOAD_ATTR)
    window.dispatchEvent(new Event(PRELOAD_END_EVENT))
}

// Inline and blocking on purpose (see above). Keep it in step with the
// constants in this file.
export const PRELOAD_SCRIPT = `(function(){try{var w=window,d=document,r=d.documentElement;if(/^\\/(admin|auth|api)(\\/|$)/.test(location.pathname)||sessionStorage.getItem("${PRELOAD_KEY}")||matchMedia("(prefers-reduced-motion: reduce)").matches)return;w.__dpPreload="on";r.setAttribute("${PRELOAD_ATTR}","");try{w.__dpScrollRestoration=history.scrollRestoration;history.scrollRestoration="manual";if(location.hash)history.replaceState(history.state,"",location.pathname+location.search)}catch(e){}var off=function(){if(w.__dpPreload!=="on"||w.__dpPreloadOwned)return;w.__dpPreload="off";try{history.scrollRestoration=w.__dpScrollRestoration||"auto"}catch(e){}r.removeAttribute("${PRELOAD_ATTR}");w.dispatchEvent(new Event("${PRELOAD_END_EVENT}"))};d.addEventListener("DOMContentLoaded",function(){if(!d.querySelector("[data-pf-loader]"))off()});setTimeout(off,${SAFETY_MS})}catch(e){}})()`
