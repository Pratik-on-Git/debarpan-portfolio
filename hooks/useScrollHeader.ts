"use client"

import { useEffect, useState } from "react"
import { isProgrammaticScroll, markProgrammaticScroll, markUserScroll } from "@/lib/scrollIntent"

// "top"      — at (or very near) the top of the page: the plain, see-through bar.
// "floating" — scrolled, and the visitor is reading upwards (or has only just
//              left the top): the bar is wrapped in its floating capsule.
// "hidden"   — scrolling down through the page: the capsule slides out above
//              the viewport so it never covers what's being read.
export type HeaderMode = "top" | "floating" | "hidden"

// Below this the header is the plain bar. Small, so the capsule forms as soon
// as content starts passing underneath it.
const FLOAT_AFTER = 40
// Scrolling down only hides the capsule once the visitor is clearly into the
// page — near the top it stays, so the bar → capsule morph is actually seen.
const HIDE_AFTER = 200
// Direction is judged over at least this much travel, so trackpad jitter and
// Lenis' last sub-pixel frames of a glide don't flicker the header.
const DIRECTION_TOLERANCE = 8
// Keys that scroll the page. Tab, Enter and the like don't count: Enter on a
// #link starts a glide the site drives, and Tab's focus scrolling shouldn't
// pull back a header that is deliberately unreachable while hidden.
const SCROLL_KEYS = new Set(["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "])

// A plain, unmodified click on a link to a #section of this same page — the
// local nav, footer section links, "jump to" CTAs. Lenis turns it into a glide.
const isSamePageHashClick = (event: MouseEvent) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false
    const link = event.composedPath().find((node): node is HTMLAnchorElement => node instanceof HTMLAnchorElement && Boolean(node.href))
    if (!link) return false
    const target = new URL(link.href)
    return Boolean(target.hash) && target.host === location.host && target.pathname === location.pathname
}

// Reads the window's scroll position (Lenis scrolls the real document, so
// native scroll events fire for both wheel glides and touch). One rAF-batched
// read per frame; state only changes when the mode does, so scrolling doesn't
// re-render the header every frame.
export default function useScrollHeader() {
    const [mode, setMode] = useState<HeaderMode>("top")

    useEffect(() => {
        let anchorY = Math.max(0, window.scrollY)
        let frame = 0

        const update = () => {
            frame = 0
            // Clamp: iOS rubber-banding reports negative offsets at the top.
            const y = Math.max(0, window.scrollY)

            if (y <= FLOAT_AFTER) {
                anchorY = y
                setMode("top")
                return
            }

            const travelled = y - anchorY
            if (Math.abs(travelled) < DIRECTION_TOLERANCE) {
                // Not enough movement to call a direction, but if we just left
                // the top zone the capsule should still form.
                setMode((current) => (current === "top" ? "floating" : current))
                return
            }
            anchorY = y

            // Moving up brings the capsule back only when the visitor is the
            // one scrolling. A glide the site started (a local-nav link to a
            // section further up) keeps whatever is showing: the header stays
            // hidden and the local nav the visitor just used stays in place.
            if (travelled < 0) {
                if (!isProgrammaticScroll()) setMode("floating")
            }
            else setMode((current) => (y > HIDE_AFTER ? "hidden" : current === "top" ? "floating" : current))
        }

        const onScroll = () => {
            if (!frame) frame = requestAnimationFrame(update)
        }

        // Real input hands the page back to the visitor; a #section link click
        // marks the glide that follows as the site's. Capture phase, so these
        // run before any handler that starts a glide of its own (which then
        // marks it programmatic again, e.g. ScreenRail's ←/→).
        const onUserInput = () => markUserScroll()
        const onKeyDown = (event: KeyboardEvent) => {
            if (SCROLL_KEYS.has(event.key)) markUserScroll()
        }
        const onClick = (event: MouseEvent) => {
            if (isSamePageHashClick(event)) markProgrammaticScroll()
        }
        const capture = { capture: true, passive: true }
        window.addEventListener("wheel", onUserInput, capture)
        window.addEventListener("touchstart", onUserInput, capture)
        window.addEventListener("pointerdown", onUserInput, capture)
        window.addEventListener("keydown", onKeyDown, capture)
        window.addEventListener("click", onClick, capture)

        // Sync once on mount: a reload or back navigation can restore the page
        // mid-scroll, and the capsule should already be there.
        frame = requestAnimationFrame(update)
        window.addEventListener("scroll", onScroll, { passive: true })
        return () => {
            window.removeEventListener("scroll", onScroll)
            window.removeEventListener("wheel", onUserInput, capture)
            window.removeEventListener("touchstart", onUserInput, capture)
            window.removeEventListener("pointerdown", onUserInput, capture)
            window.removeEventListener("keydown", onKeyDown, capture)
            window.removeEventListener("click", onClick, capture)
            if (frame) cancelAnimationFrame(frame)
        }
    }, [])

    return mode
}
