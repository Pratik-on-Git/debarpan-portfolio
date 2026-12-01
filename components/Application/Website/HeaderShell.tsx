"use client"

import { useEffect, useRef, type ReactNode } from "react"
import useScrollHeader, { type HeaderMode } from "@/hooks/useScrollHeader"

// Tailwind's `sm`; below it the header's row carries no nudge.
const SM_BREAKPOINT = "(min-width: 40rem)"
// How far the row — and with it the capsule — is nudged down as the capsule
// forms (Header: `sm:group-data-floating/header:translate-y-1`). That is a
// transform, so the layout measurements below don't see it.
const FLOAT_NUDGE = 4

// The bottom edge of the floating capsule, measured from the top of the
// header. offsetTop/offsetHeight rather than getBoundingClientRect: they
// report the laid-out box, so the answer is the same whether the capsule is
// at rest or part-way through the scale it fades in with.
function capsuleBottom(header: HTMLElement) {
    const capsule = header.querySelector<HTMLElement>("[data-capsule]")
    if (!capsule) return header.offsetHeight
    let top = 0
    for (let node: HTMLElement | null = capsule; node && node !== header; node = node.offsetParent as HTMLElement | null) top += node.offsetTop
    const bottom = top + capsule.offsetHeight + (window.matchMedia(SM_BREAKPOINT).matches ? FLOAT_NUDGE : 0)
    // If the offsetParent chain ever skipped the header (it is the capsule's
    // nearest positioned ancestor today), the sum would be a page position
    // rather than an offset inside the header — fall back to the whole bar.
    return bottom > 0 && bottom <= header.offsetHeight + FLOAT_NUDGE ? bottom : header.offsetHeight
}

function headerOffset(mode: HeaderMode, header: HTMLElement) {
    if (mode === "hidden") return 0
    return mode === "floating" ? capsuleBottom(header) : header.offsetHeight
}

// The <header> element and its scroll behaviour; the contents stay server
// rendered and style themselves from the state exposed here:
//   data-floating — scrolled away from the top (capsule shown)
//   data-hidden   — scrolling down (whole header slid out above the viewport)
// as Tailwind variants `group-data-floating/header:` etc.
//
// Everything animates with transform/opacity only. The header's box never
// changes size, so the page below never shifts while it morphs.
//
// Plain bar: the design's full-width band — a faint grey tint,
// rgba(66,66,66,0.2), over a blur of whatever passes underneath. The capsule
// brings its own fill and blur, so the band fades out under it.
//
// Hide is quick and accelerating (gets out of the way); reveal is slower with
// a long ease-out, so the capsule glides down and settles.
//
// Once slid out, the header is also `visibility: hidden` (visibility flips at
// the end of the slide, and back instantly on reveal). Otherwise Tab could
// land on an off-screen link and the browser would jump the page hundreds of
// pixels up to show it. Keyboard focus goes on into the page instead, and any
// upward scroll (↑, Page Up, Home) brings the header back.
export default function HeaderShell({ children }: { children: ReactNode }) {
    const mode = useScrollHeader()
    const ref = useRef<HTMLElement>(null)

    // Where the header's chrome ends, published on <html> for anything else
    // that sticks at the top of the viewport — today the pages' local nav
    // (portfolio/LocalNav), which parks on this line:
    //   "top"      the band's own height (98px on desktop, taller on phones,
    //              where the nav wraps to a second row), so the two bars
    //              stack the way the Figma frame has them;
    //   "floating" the bottom edge of the capsule, ~10px up inside the
    //              header's box. The bar rides up and tucks under the island,
    //              and its frosted surface carries on up behind the capsule
    //              (.pf-under-header in app/globals.css), so the top of the
    //              page reads as one panel with the capsule raised on it
    //              rather than two bars with the page scrolling through the
    //              gaps either side of it;
    //   "hidden"   0 — the header has left, so the bar takes the top itself.
    // Measured rather than hard-coded: both lines move with the layout.
    useEffect(() => {
        const root = document.documentElement
        const header = ref.current
        if (!header) return

        const publish = () => {
            root.dataset.pfHeader = mode
            root.style.setProperty("--pf-header-offset", `${Math.round(headerOffset(mode, header))}px`)
        }

        publish()
        // The header grows a row when the window narrows past `lg`.
        const observer = new ResizeObserver(publish)
        observer.observe(header)
        return () => observer.disconnect()
    }, [mode])

    // Admin and sign-in have no site header, so leave nothing behind for them.
    useEffect(
        () => () => {
            delete document.documentElement.dataset.pfHeader
            document.documentElement.style.removeProperty("--pf-header-offset")
        },
        []
    )

    return (
        <header
            ref={ref}
            data-mode={mode}
            data-floating={mode !== "top" ? "" : undefined}
            data-hidden={mode === "hidden" ? "" : undefined}
            className={[
                "group/header pointer-events-none sticky top-0 z-50",
                "transition-[translate,visibility] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-[translate]",
                "data-hidden:invisible data-hidden:-translate-y-full data-hidden:duration-300 data-hidden:ease-[cubic-bezier(0.55,0,1,0.45)]",
                "before:absolute before:inset-0 before:bg-[var(--pf-band)] before:backdrop-blur-xl before:transition-opacity before:duration-500",
                "data-floating:before:opacity-0",
            ].join(" ")}
        >
            {children}
        </header>
    )
}
