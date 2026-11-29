"use client"

import { useEffect } from "react"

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
const SELECTOR = "[data-reveal]:not([data-revealed])"

export default function RevealController() {
    useEffect(() => {
        const observed = new WeakSet<Element>()
        let frame = 0
        const io = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (entry.isIntersecting || entry.boundingClientRect.bottom < 0) {
                        entry.target.setAttribute("data-revealed", "")
                        io.unobserve(entry.target)
                    }
                }
            },
            { rootMargin: "0px 0px -12% 0px" }
        )

        const scan = () => {
            frame = 0
            for (const element of document.querySelectorAll(SELECTOR)) {
                if (observed.has(element)) continue
                observed.add(element)
                io.observe(element)
            }
        }

        frame = requestAnimationFrame(scan)
        const mo = new MutationObserver(() => {
            if (!frame) frame = requestAnimationFrame(scan)
        })
        mo.observe(document.body, { childList: true, subtree: true })

        return () => {
            if (frame) cancelAnimationFrame(frame)
            mo.disconnect()
            io.disconnect()
        }
    }, [])

    return null
}
