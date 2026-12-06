"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { PillLabel, pillClassName } from "./Pill"
import RollText from "./RollText"
import { PAGE_FRAME } from "./Section"

export type LocalNavProps = {
    // Accessible name of the nav ("Designer sections").
    label: string
    // Optional page title on the left (Contact); without it the section links
    // sit on the left (Designer).
    title?: string
    // A back control shown on the left in place of the title (case studies):
    // the section links and CTA shift to the right, same as with a title.
    back?: ReactNode
    // `id`s match the sections on the page.
    items: { id: string; label: string }[]
    cta: { label: string; href: string }
    // "solid" = the Home design's #1D1AEB pill; "primary" = the gradient one.
    ctaVariant?: "primary" | "solid"
    // On phones the inline CTA crowds the section links (they scroll under it
    // and the last one clips). When set, the CTA is lifted out of the bar
    // below `sm` and floated as a fixed pill at the bottom-right instead, so
    // the links get the full width and the action stays reachable while
    // scrolling.
    ctaFloatMobile?: boolean
    // Filter mode (Works): the items are toggle buttons that pick what the
    // list below shows (`controls` = its id) instead of links to sections,
    // so there's no scroll-spy and `items[].id` are filter values.
    filter?: { selected: string; onSelect: (id: string) => void; controls: string }
}

// A section counts as "current" once its top has passed this line (from the
// top of the viewport) — just under the sticky bars.
const ACTIVE_LINE = 0.35

// Apple-style local nav under the site header (64px, hairline below):
// section links + one pill action. Sticks to the top of the viewport; when
// the site header slides back in (scrolling up) this bar steps up and out of
// the way (`pf-local-nav` + `data-stuck`, app/globals.css), so only one bar
// ever shows and nothing of it peeks around the floating capsule.
//
// Links are plain <a href="#id"> so Lenis glides to them (see PageHero). The
// current section is tracked from scroll position (one rAF-batched read per
// frame) and exposed as aria-current. The CTA is a plain <a> for mailto: /
// external links and same-page anchors, a <Link> for site routes.
export default function LocalNav({ label, title, back, items, cta, ctaVariant = "primary", ctaFloatMobile, filter }: LocalNavProps) {
    const [current, setCurrent] = useState<string | undefined>(items[0]?.id)
    const [stuck, setStuck] = useState(false)
    // A zero-height marker where the bar sits in the flow. The bar itself
    // can't be measured for this: it is translated out of view while the
    // header floats over it, which would move its own rect.
    const sentinel = useRef<HTMLDivElement>(null)

    const spy = !filter
    useEffect(() => {
        let frame = 0
        const update = () => {
            frame = 0
            if (sentinel.current) setStuck(sentinel.current.getBoundingClientRect().top < 0)
            if (!spy) return
            const line = window.innerHeight * ACTIVE_LINE
            let next: string | undefined = items[0]?.id
            for (const item of items) {
                const section = document.getElementById(item.id)
                if (section && section.getBoundingClientRect().top <= line) next = item.id
            }
            // At the very bottom the last section may never reach the line.
            if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) next = items.at(-1)?.id
            setCurrent(next)
        }
        const onScroll = () => {
            if (!frame) frame = requestAnimationFrame(update)
        }
        frame = requestAnimationFrame(update)
        window.addEventListener("scroll", onScroll, { passive: true })
        window.addEventListener("resize", onScroll)
        return () => {
            window.removeEventListener("scroll", onScroll)
            window.removeEventListener("resize", onScroll)
            if (frame) cancelAnimationFrame(frame)
        }
    }, [items, spy])

    const links = (
        <ul className="-mx-2 flex min-w-0 items-center gap-1 overflow-x-auto px-2 [scrollbar-width:none] sm:gap-6 lg:gap-8 [&::-webkit-scrollbar]:hidden">
            {items.map((item) => {
                const active = item.id === (filter ? filter.selected : current)
                const className = cn(
                    "block rounded-md px-1.5 py-1 text-sm leading-[1.45] whitespace-nowrap transition-colors duration-200 sm:px-0",
                    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pf-lilac",
                    active ? "text-pf-ink" : "text-pf-muted hover:text-pf-ink"
                )
                return (
                    <li key={item.id} className="shrink-0">
                        {filter ? (
                            <button type="button" aria-pressed={active} aria-controls={filter.controls} onClick={() => filter.onSelect(item.id)} className={className}>
                                <RollText>{item.label}</RollText>
                            </button>
                        ) : (
                            <a href={`#${item.id}`} aria-current={active ? "location" : undefined} className={className}>
                                <RollText>{item.label}</RollText>
                            </a>
                        )}
                    </li>
                )
            })}
        </ul>
    )

    // Same-page anchors ("#next-project") stay plain <a> so Lenis glides;
    // mailto:/tel:/external links too. Site routes use <Link>.
    const renderAction = (className: string) =>
        /^(mailto:|tel:|https?:|#)/.test(cta.href) ? (
            <a href={cta.href} className={className}>
                <PillLabel>{cta.label}</PillLabel>
            </a>
        ) : (
            <Link href={cta.href} className={className}>
                <PillLabel>{cta.label}</PillLabel>
            </Link>
        )

    // Inline CTA in the bar. When it floats on phones, hide this copy there.
    const action = renderAction(cn(pillClassName({ variant: ctaVariant, size: "sm" }), ctaFloatMobile && "hidden sm:inline-flex"))

    // Floating copy: fixed at the bottom-right on phones only, cleared of the
    // safe-area inset, with a soft shadow so it reads above the content.
    const floatingAction = ctaFloatMobile
        ? renderAction(
              cn(
                  pillClassName({ variant: ctaVariant, size: "sm" }),
                  "fixed right-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-40 shadow-lg shadow-black/25 sm:hidden"
              )
          )
        : null

    return (
        <>
            <div ref={sentinel} aria-hidden />
            <div
                data-stuck={stuck ? "" : undefined}
                className="pf-local-nav sticky top-0 z-40 border-b border-pf-line bg-[var(--pf-glass)] backdrop-blur-xl backdrop-saturate-150"
            >
                <nav aria-label={label} className={cn(PAGE_FRAME, "flex h-14 items-center justify-between gap-4 sm:h-16")}>
                    {back || title ? (
                        <>
                            {/* The back control stays visible on phones; a plain
                                title hides there to leave room for the links. */}
                            {back ?? <p className="hidden shrink-0 text-xl leading-[1.45] font-medium tracking-[-0.015em] text-pf-ink sm:block">{title}</p>}
                            <div className="flex min-w-0 flex-1 items-center justify-between gap-4 sm:flex-none sm:justify-end sm:gap-8">
                                {links}
                                {action}
                            </div>
                        </>
                    ) : (
                        <>
                            {links}
                            {action}
                        </>
                    )}
                </nav>
            </div>
            {floatingAction}
        </>
    )
}
