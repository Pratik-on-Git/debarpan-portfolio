"use client"

import { useEffect } from "react"
import { isPreloading, whenPreloadEnds } from "@/lib/preloader"

// Reveals `[data-reveal]` elements as they scroll into view by adding
// `data-revealed` (the CSS in app/globals.css does the animating). Once per
// element: content never hides again when scrolled back past.
//
// One observer for the whole site, mounted in the website layout. A
// MutationObserver picks up elements added later (client navigation to
// another page, slides rendered after hydration), batched to one scan per
// frame. Renders nothing.
//
// The trigger line sits 12% above the bottom of the viewport, so a reveal
// starts when the element is properly on screen, not on its first pixel.
// Anything already above that line on load (e.g. after a reload mid-page)
// reveals at once.
//
// Hydration: the page segment streams in inside a Suspense boundary and is
// hydrated in its own, later commit, so the MutationObserver sees its HTML
// before React has claimed it. Writing `data-revealed` onto markup React has
// not hydrated yet is a hydration mismatch (React compares the attributes it
// finds with the props it renders), so an element is only marked once React
// has attached its fiber to it — the same constraint FocusController meets
// with `useFocusSection`. One that comes into view earlier waits, checked
// once a frame, which is invisible: hydration follows within a few frames.
// If React's internal key ever changes, the fallback still reveals it after
// HYDRATION_WAIT_MS rather than leaving content hidden.
//
// First visit: while the loader covers the page (lib/preloader.ts), what is
// already in view would reveal unseen behind the curtain. Those reveals are
// held and run together the moment it starts to open.
const SELECTOR = "[data-reveal]:not([data-revealed])"
const HYDRATION_WAIT_MS = 1500

function isHydrated(element: Element) {
    for (const key in element) {
        if (key.startsWith("__reactFiber$")) return true
    }
    return false
}

export default function RevealController() {
    useEffect(() => {
        const observed = new WeakSet<Element>()
        // Elements in view but not hydrated yet → when they started waiting.
        const waiting = new Map<Element, number>()
        let scanFrame = 0
        let waitFrame = 0
        const held = new Set<Element>()

        const reveal = (element: Element) => {
            if (isPreloading()) held.add(element)
            else element.setAttribute("data-revealed", "")
        }
        const releaseHeld = whenPreloadEnds(() => {
            for (const element of held) if (element.isConnected) element.setAttribute("data-revealed", "")
            held.clear()
        })

        const checkWaiting = () => {
            waitFrame = 0
            const now = performance.now()
            for (const [element, since] of waiting) {
                if (!element.isConnected) {
                    waiting.delete(element)
                } else if (isHydrated(element) || now - since > HYDRATION_WAIT_MS) {
                    waiting.delete(element)
                    reveal(element)
                }
            }
            if (waiting.size) waitFrame = requestAnimationFrame(checkWaiting)
        }

        const io = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (entry.isIntersecting || entry.boundingClientRect.bottom < 0) {
                        io.unobserve(entry.target)
                        if (isHydrated(entry.target)) {
                            reveal(entry.target)
                        } else {
                            waiting.set(entry.target, performance.now())
                            if (!waitFrame) waitFrame = requestAnimationFrame(checkWaiting)
                        }
                    }
                }
            },
            { rootMargin: "0px 0px -12% 0px" }
        )

        const scan = () => {
            scanFrame = 0
            for (const element of document.querySelectorAll(SELECTOR)) {
                if (observed.has(element)) continue
                observed.add(element)
                io.observe(element)
            }
        }

        scanFrame = requestAnimationFrame(scan)
        const mo = new MutationObserver(() => {
            if (!scanFrame) scanFrame = requestAnimationFrame(scan)
        })
        mo.observe(document.body, { childList: true, subtree: true })

        return () => {
            if (scanFrame) cancelAnimationFrame(scanFrame)
            if (waitFrame) cancelAnimationFrame(waitFrame)
            mo.disconnect()
            io.disconnect()
            waiting.clear()
            releaseHeld()
            held.clear()
        }
    }, [])

    return null
}
