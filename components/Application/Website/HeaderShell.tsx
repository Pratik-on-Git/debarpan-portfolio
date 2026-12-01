"use client"

import { useEffect, useRef, type ReactNode } from "react"
import useScrollHeader from "@/hooks/useScrollHeader"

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

    // How much room the header is taking at the top of the viewport, published
    // on <html> for anything else that sticks there — today the pages' local
    // nav (portfolio/LocalNav). It can't simply stick at 0 and let the header
    // cover it: the capsule is inset 8px from the header's box and only 80%
    // opaque, so a bar stuck at the very top glows through it and its pill
    // pokes out above its top edge. Instead the bar sticks to this line, which
    // is the header's own height while it is on screen and 0 once it has slid
    // out of view, so the two never overlap and only the header's motion moves
    // either of them. Measured rather than hard-coded, because the header is
    // 98px on desktop and taller on phones, where the nav wraps to a second row.
    useEffect(() => {
        const root = document.documentElement
        const header = ref.current
        if (!header) return

        const publish = () => {
            root.dataset.pfHeader = mode
            root.style.setProperty("--pf-header-offset", `${mode === "hidden" ? 0 : Math.round(header.offsetHeight)}px`)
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
