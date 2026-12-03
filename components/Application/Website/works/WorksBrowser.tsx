"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import Link from "next/link"
import { useLenis } from "lenis/react"
import ContentPending from "@/components/Application/Website/portfolio/ContentPending"
import LiveDot from "@/components/Application/Website/portfolio/LiveDot"
import LocalNav from "@/components/Application/Website/portfolio/LocalNav"
import { PillLabel } from "@/components/Application/Website/portfolio/Pill"
import { PAGE_FRAME } from "@/components/Application/Website/portfolio/Section"
import { WORK_CATEGORIES, type WorkCategory } from "@/lib/content/projects"
import { WORKS_CONTENT } from "@/lib/content/works"
import { revealDelay, STAGGER_MS } from "@/lib/motion"
import { cn } from "@/lib/utils"
import { WEBSITE_CONTACT_FOR } from "@/routes/WebsiteRoute"
import { markProgrammaticScroll } from "@/lib/scrollIntent"

// What a row needs — plain data, so the server page can hand it over. `category`
// is the project's primary category label (the first pill); `status` is its
// Status fact (the second pill) with the tone that colours it.
export type WorkRow = {
    slug: string
    name: string
    category: string
    status?: { value: string; tone?: "live" | "hold" }
    categories: WorkCategory[]
    href?: string
}

const LIST_ID = "works-list"

// The first filter, and the one the page opens on: every project, in
// PROJECTS order, whatever its category.
const ALL = { id: "all", label: "All Projects" } as const
const FILTERS = [ALL, ...WORK_CATEGORIES]
type WorkFilter = (typeof FILTERS)[number]["id"]

// Clears the site header when the list is brought back into view (it shows
// again on the way up, and the local nav steps out of its way).
const HEADER_CLEARANCE = 120

// The Works page below the site header: the local nav as category filters,
// the hero (server-rendered, passed in), then every project ("All Projects",
// the default) or those in the picked category. The filter is plain client state — the page stays fully static.
//
// Picking a category while scrolled past the top of the list glides back to
// it, so the change is never made out of sight.
export default function WorksBrowser({ hero, rows }: { hero: ReactNode; rows: WorkRow[] }) {
    const [category, setCategory] = useState<WorkFilter>(ALL.id)
    const list = useRef<HTMLDivElement>(null)
    const lenis = useLenis()

    // Set when a pick should bring the list back into view. The glide waits
    // for the new rows to render: from a short category the page grows, and
    // Lenis would otherwise clamp the target to the old, shorter page.
    const glide = useRef(false)

    const select = (id: string) => {
        const top = list.current?.getBoundingClientRect().top
        glide.current = top !== undefined && top < 64
        setCategory(id as WorkFilter)
    }

    useEffect(() => {
        if (!glide.current || !list.current || !lenis) return
        glide.current = false
        lenis.resize()
        markProgrammaticScroll()
        lenis.scrollTo(list.current, { offset: -HEADER_CLEARANCE })
    }, [category, lenis])

    const shown = category === ALL.id ? rows : rows.filter((row) => row.categories.includes(category))
    const label = FILTERS.find((item) => item.id === category)?.label

    return (
        <>
            <LocalNav
                label={WORKS_CONTENT.localNav.label}
                items={FILTERS.map(({ id, label }) => ({ id, label }))}
                cta={{ label: WORKS_CONTENT.localNav.cta, href: WEBSITE_CONTACT_FOR("designer") }}
                ctaVariant="solid"
                filter={{ selected: category, onSelect: select, controls: LIST_ID }}
            />
            {hero}
            <div ref={list} id={LIST_ID}>
                {shown.length ? (
                    // Keyed by category so a switch re-runs the rows' reveal.
                    <ul key={category} aria-label={category === ALL.id ? label : `${label} projects`}>
                        {shown.map((row, index) => (
                            <Row key={row.slug} row={row} index={index} />
                        ))}
                    </ul>
                ) : (
                    <div className={cn(PAGE_FRAME, "border-t border-pf-line py-12 sm:py-16 lg:py-[75px]")}>
                        <ContentPending label={WORKS_CONTENT.pending} />
                    </div>
                )}
            </div>
        </>
    )
}

const ROW_BUTTON_BASE =
    "inline-flex h-14 w-full shrink-0 items-center justify-center rounded-[12px] border border-pf-edge bg-[var(--pf-ghost-fill)] px-10 text-base leading-[1.45] whitespace-nowrap text-pf-cream sm:w-auto"

// One project (Figma "Experience" rows, 1280 × 131): the name with a row of tag
// pills (category · status) 28px below it on the left, a 56px, 12px-radius
// ghost button on the right, 24px above and below, between full-bleed
// hairlines. On phones the button drops under the copy.
function Row({ row, index }: { row: WorkRow; index: number }) {
    return (
        <li className="border-b border-pf-line first:border-t">
            <div data-reveal="up" style={revealDelay(index * STAGGER_MS)} className={cn(PAGE_FRAME, "flex flex-col items-start gap-6 py-6 lg:flex-row lg:items-center lg:justify-between lg:gap-[50px]")}>
                <div className="flex max-w-[750px] flex-col items-start gap-7">
                    <h2 className="text-2xl leading-[1.08] tracking-[-0.03em] text-pf-ink">{row.name}</h2>
                    {/* Figma "Frame 1410189558": the tag pills, 16px apart — 29px
                        tall (10px padding round a cap-trimmed 12px label), #292929.
                        A live status is the design's green "Live •" (Medium,
                        −0.015em) with the breathing dot; any other status is white. */}
                    <ul aria-label="Project details" className="flex flex-wrap items-start gap-4">
                        <li className="inline-flex h-[29px] items-center rounded-[15px] bg-pf-tag px-4 text-xs leading-4 text-pf-strong">
                            {row.category}
                        </li>
                        {row.status && (
                            <li
                                className={cn(
                                    "inline-flex h-[29px] items-center gap-1 rounded-[15px] bg-pf-tag px-4 text-xs",
                                    row.status.tone === "live" ? "leading-[1.45] font-medium tracking-[-0.015em] text-pf-live" : "leading-4 text-pf-strong"
                                )}
                            >
                                {row.status.value}
                                {row.status.tone === "live" && <LiveDot className="size-1" />}
                            </li>
                        )}
                    </ul>
                </div>
                {row.href ? (
                    <Link
                        href={row.href}
                        aria-label={`${WORKS_CONTENT.row.cta}: ${row.name}`}
                        className={cn(
                            ROW_BUTTON_BASE,
                            "group gap-2 transition-[background-color,border-color,scale] duration-300 ease-(--ease-pf) hover:border-pf-dim hover:bg-[var(--pf-ghost-hover)] active:scale-[0.98]",
                            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pf-lilac"
                        )}
                    >
                        <PillLabel>{WORKS_CONTENT.row.cta}</PillLabel>
                        <svg aria-hidden viewBox="0 0 12 12" className="size-3 transition-transform duration-300 ease-(--ease-pf) group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                            <path d="M2.5 9.5 9.5 2.5M4 2.5h5.5V8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    </Link>
                ) : (
                    <span aria-disabled="true" title={WORKS_CONTENT.row.pendingCta} className={cn(ROW_BUTTON_BASE, "cursor-default opacity-70")}>
                        {WORKS_CONTENT.row.pendingCta}
                    </span>
                )}
            </div>
        </li>
    )
}
