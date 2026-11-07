"use client"

import { useEffect, useState } from "react"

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

            if (travelled < 0) setMode("floating")
            else setMode((current) => (y > HIDE_AFTER ? "hidden" : current === "top" ? "floating" : current))
        }

        const onScroll = () => {
            if (!frame) frame = requestAnimationFrame(update)
        }

        // Sync once on mount: a reload or back navigation can restore the page
        // mid-scroll, and the capsule should already be there.
        frame = requestAnimationFrame(update)
        window.addEventListener("scroll", onScroll, { passive: true })
        return () => {
            window.removeEventListener("scroll", onScroll)
            if (frame) cancelAnimationFrame(frame)
        }
    }, [])

    return mode
}
