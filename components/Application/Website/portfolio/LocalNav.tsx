"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { PillLabel, pillClassName } from "./Pill"
import { PAGE_FRAME } from "./Section"

export type LocalNavProps = {
    // Accessible name of the nav ("Designer sections").
    label: string
    // Optional page title on the left (Contact); without it the section links
    // sit on the left (Designer).
    title?: string
    // `id`s match the sections on the page.
    items: { id: string; label: string }[]
    cta: { label: string; href: string }
    // "solid" = the Home design's #1D1AEB pill; "primary" = the gradient one.
    ctaVariant?: "primary" | "solid"
}

// A section counts as "current" once its top has passed this line (from the
// top of the viewport) — just under the sticky bars.
const ACTIVE_LINE = 0.35

// Apple-style local nav under the site header (64px, hairline below):
// section links + one pill action. It sticks under the header rather than at
// the very top (`pf-under-header` follows --pf-header-offset, published by
// HeaderShell): the header's capsule is translucent and inset 8px from its
// box, so a bar stuck at 0 glowed through it and its pill poked out above
// its top edge. The two now stack, and the bar rides up to the top as the
// header slides out of view on the way down the page.
//
// Links are plain <a href="#id"> so Lenis glides to them (see PageHero). The
// current section is tracked from scroll position (one rAF-batched read per
// frame) and exposed as aria-current. The CTA is a plain <a> for mailto: /
// external links and same-page anchors, a <Link> for site routes.
export default function LocalNav({ label, title, items, cta, ctaVariant = "primary" }: LocalNavProps) {
    const [current, setCurrent] = useState<string | undefined>(items[0]?.id)

    useEffect(() => {
        let frame = 0
        const update = () => {
            frame = 0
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
    }, [items])

    const links = (
        <ul className="-mx-2 flex min-w-0 items-center gap-1 overflow-x-auto px-2 [scrollbar-width:none] sm:gap-6 lg:gap-8 [&::-webkit-scrollbar]:hidden">
            {items.map((item) => {
                const active = item.id === current
                return (
                    <li key={item.id} className="shrink-0">
                        <a
                            href={`#${item.id}`}
                            aria-current={active ? "location" : undefined}
                            className={cn(
                                "block rounded-md px-1.5 py-1 text-sm leading-[1.45] whitespace-nowrap transition-colors duration-200 sm:px-0",
                                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pf-lilac",
                                active ? "text-pf-ink" : "text-pf-muted hover:text-pf-ink"
                            )}
                        >
                            {item.label}
                        </a>
                    </li>
                )
            })}
        </ul>
    )

    const ctaClass = pillClassName({ variant: ctaVariant, size: "sm" })
    // Same-page anchors ("#next-project") stay plain <a> so Lenis glides.
    const action = /^(mailto:|tel:|https?:|#)/.test(cta.href) ? (
        <a href={cta.href} className={ctaClass}>
            <PillLabel>{cta.label}</PillLabel>
        </a>
    ) : (
        <Link href={cta.href} className={ctaClass}>
            <PillLabel>{cta.label}</PillLabel>
        </Link>
    )

    return (
        <div className="pf-under-header z-40 border-b border-pf-line bg-[var(--pf-glass)] backdrop-blur-xl backdrop-saturate-150">
            <nav aria-label={label} className={cn(PAGE_FRAME, "flex h-14 items-center justify-between gap-4 sm:h-16")}>
                {title ? (
                    <>
                        <p className="hidden shrink-0 text-xl leading-[1.45] font-medium tracking-[-0.015em] text-pf-ink sm:block">{title}</p>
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
    )
}
