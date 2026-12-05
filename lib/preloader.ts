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
// Two safety nets in the script, so the page can never stay covered:
//   - no loader in the document once it has parsed (the root 404, which sits
//     outside the website layout) → release at DOMContentLoaded;
//   - the loader's JS never takes over (a chunk failed) → release after
//     SAFETY_MS. Once it has taken over (`__dpPreloadOwned`) it caps itself.

export const PRELOAD_ATTR = "data-pf-preload"
export const PRELOAD_KEY = "dp:intro"
export const PRELOAD_END_EVENT = "dp:preload-end"
const SAFETY_MS = 10000

declare global {
    interface Window {
        __dpPreload?: "on" | "off"
        __dpPreloadOwned?: boolean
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

// Hands the page back: first-paint animations resume, scroll unlocks, held
// reveals run. Idempotent.
export function endPreload() {
    if (window.__dpPreload !== "on") return
    window.__dpPreload = "off"
    document.documentElement.removeAttribute(PRELOAD_ATTR)
    window.dispatchEvent(new Event(PRELOAD_END_EVENT))
}

// Inline and blocking on purpose (see above). Keep it in step with the
// constants in this file.
export const PRELOAD_SCRIPT = `(function(){try{var w=window,d=document,r=d.documentElement;if(/^\\/(admin|auth|api)(\\/|$)/.test(location.pathname)||sessionStorage.getItem("${PRELOAD_KEY}")||matchMedia("(prefers-reduced-motion: reduce)").matches)return;w.__dpPreload="on";r.setAttribute("${PRELOAD_ATTR}","");var off=function(){if(w.__dpPreload!=="on"||w.__dpPreloadOwned)return;w.__dpPreload="off";r.removeAttribute("${PRELOAD_ATTR}");w.dispatchEvent(new Event("${PRELOAD_END_EVENT}"))};d.addEventListener("DOMContentLoaded",function(){if(!d.querySelector("[data-pf-loader]"))off()});setTimeout(off,${SAFETY_MS})}catch(e){}})()`
