"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { pillClassName } from "@/components/Application/Website/portfolio/Pill"
import { PAGE_FRAME } from "@/components/Application/Website/portfolio/Section"
import { DESIGNER_CONTENT } from "@/lib/content/designer"
import { cn } from "@/lib/utils"
import { WEBSITE_CONTACT_FOR } from "@/routes/WebsiteRoute"

const { localNav } = DESIGNER_CONTENT

// A section counts as "current" once its top has passed this line (from the
// top of the viewport) — just under the sticky bars.
const ACTIVE_LINE = 0.35

// Apple-style local nav under the site header: section links on the left,
// "Hire me" on the right, hairline below. Sticks to the top of the viewport;
// when the site header slides back in (scrolling up) it covers this bar, so
// only one bar ever shows.
//
// Links are plain <a href="#id"> so Lenis glides to them (see PageHero). The
// current section is tracked from scroll position (one rAF-batched read per
// frame) and exposed as aria-current.
export default function LocalNav() {
    const [current, setCurrent] = useState(localNav.items[0]?.id)

    useEffect(() => {
        let frame = 0
        const update = () => {
            frame = 0
            const line = window.innerHeight * ACTIVE_LINE
            let next = localNav.items[0]?.id
            for (const item of localNav.items) {
                const section = document.getElementById(item.id)
                if (section && section.getBoundingClientRect().top <= line) next = item.id
            }
            // At the very bottom the last section may never reach the line.
            if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) next = localNav.items.at(-1)?.id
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
    }, [])

    return (
        <div className="sticky top-0 z-40 border-b border-pf-line bg-black/80 backdrop-blur-xl backdrop-saturate-150">
            <nav aria-label={`${localNav.label} sections`} className={cn(PAGE_FRAME, "flex h-14 items-center justify-between gap-4 sm:h-16")}>
                <ul className="-mx-2 flex min-w-0 items-center gap-1 overflow-x-auto px-2 [scrollbar-width:none] sm:gap-6 lg:gap-8 [&::-webkit-scrollbar]:hidden">
                    {localNav.items.map((item) => {
                        const active = item.id === current
                        return (
                            <li key={item.id} className="shrink-0">
                                <a
                                    href={`#${item.id}`}
                                    aria-current={active ? "location" : undefined}
                                    className={cn(
                                        "block rounded-md px-1.5 py-1 text-sm leading-[1.45] transition-colors duration-200 sm:px-0",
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
                <Link href={WEBSITE_CONTACT_FOR("designer")} className={pillClassName({ size: "sm" })}>
                    {localNav.cta}
                </Link>
            </nav>
        </div>
    )
}
