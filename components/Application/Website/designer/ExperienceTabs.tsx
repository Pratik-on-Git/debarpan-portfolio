"use client"

import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react"
import type { Experience } from "@/lib/content/designer"
import { cn } from "@/lib/utils"

// Company tabs + role details inside the profile screen (#1A1A1A panel).
// WAI-ARIA tabs: arrow keys / Home / End move between companies (roving
// tabindex, automatic activation). Entries without details yet show a
// "coming soon" panel; empty blocks (no software, no skills…) are omitted.
//
// Sized in container units of the screen (see ProfileScreen): px ÷ 9.5 =
// cqw on the 950px screen of the design, with px overrides for the stacked
// phone layout (`@max-2xl/screen:`).
//
// Height: every panel is rendered in the same grid cell, so the panel area
// is always as tall as the longest entry (the design's Sugam Homes one).
// Rendering only the selected panel would make the device frame around it
// grow and shrink as you tab; the screen keeps the design's dimensions
// instead, whichever company is selected.
//
// Motion: one #212121 capsule glides between tabs (measured from the active
// tab, re-measured when the screen resizes) instead of jumping; the panel's
// columns then rise in one after another. Until the capsule is measured
// (server render, first paint) the active tab paints its own background, so
// there is never a frame without a highlight.
//
// Phones: the row is too narrow to hold every company, so it becomes a looping
// focus carousel instead of a plain sideways scroller — the company nearest the
// middle is sharp and highlighted, the rest blur, dim and shrink with their
// distance from it, the row snaps, and the one it settles on is the one that
// opens below. The loop is five copies of the row: once a swipe has come to
// rest, the scroll is stepped back onto the middle copy by whole copies, which
// is invisible (the copies are identical) and hands the next swipe the same
// slack again either way. Only the middle copy carries the tabs — the others
// are aria-hidden, so the loop never reaches the accessibility tree or the tab
// order, where Arrow keys already wrap.
export default function ExperienceTabs({ items }: { items: Experience[] }) {
    const baseId = useId()
    // The companies are listed most recent first, so the earliest one is the
    // only one with details for now: open on the first company that has them
    // rather than on a "coming soon" panel.
    const [activeId, setActiveId] = useState((items.find(hasDetails) ?? items[0])?.id)
    // One entry per rendered tab: in the carousel that is every copy of the
    // row, in reading order, so index ÷ items.length is the copy.
    const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
    const scrollerRef = useRef<HTMLDivElement | null>(null)
    // The first centring places the row rather than animating it.
    const placedRef = useRef(false)
    // True once the visitor has moved the row themselves: only their scrolls
    // change the selected company, never the row's own placing and looping.
    const swipedRef = useRef(false)
    const [capsule, setCapsule] = useState<{ x: number; width: number; animate: boolean } | null>(null)
    const [carousel, setCarousel] = useState(false)

    const activeIndex = Math.max(0, items.findIndex((item) => item.id === activeId))
    const copies = carousel ? LOOP_COPIES : 1
    // The copy that holds the real tabs — the middle one while looping, which
    // is also the copy the row rests on between swipes.
    const base = carousel ? MIDDLE_COPY * items.length : 0

    useLayoutEffect(() => {
        // The carousel highlights the tab in the middle from its own focus
        // value instead, so there is no capsule to measure.
        const tab = carousel ? null : tabRefs.current[activeIndex]
        if (!tab) return
        const measure = (animate: boolean) => setCapsule({ x: tab.offsetLeft, width: tab.offsetWidth, animate })
        measure(capsule !== null)
        // Resizes (cqw sizing) snap the capsule without animating.
        const observer = new ResizeObserver(() => measure(false))
        observer.observe(tab)
        return () => observer.disconnect()
        // eslint-disable-next-line react-hooks/exhaustive-deps -- re-measure only when the active tab changes
    }, [activeIndex, carousel])

    // The row is a carousel exactly while one copy of it doesn't fit — the
    // same thing as the screen being too narrow for the companies, measured
    // rather than guessed at a breakpoint, since the screen is a container and
    // not the viewport. Measured from the first copy's own tabs, so the copies
    // the carousel adds can never be what keeps it one.
    useLayoutEffect(() => {
        const scroller = scrollerRef.current
        const track = scroller?.firstElementChild
        if (!scroller || !track) return
        const measure = () => {
            const first = tabRefs.current[0]
            const last = tabRefs.current[items.length - 1]
            if (!first || !last) return
            const padding = parseFloat(getComputedStyle(track).paddingLeft) || 0
            const row = last.offsetLeft + last.offsetWidth - first.offsetLeft + 2 * padding
            setCarousel(row > scroller.clientWidth + 1)
        }
        measure()
        const observer = new ResizeObserver(measure)
        observer.observe(scroller)
        observer.observe(track)
        return () => observer.disconnect()
    }, [items.length])

    // Focus falloff: the tab nearest the middle is sharp and every other one
    // blurs with its distance from it. Written straight to the DOM as
    // --tab-focus, once a frame, so scrolling the row never re-renders the
    // panel below it; only settling on a company does.
    useEffect(() => {
        const scroller = scrollerRef.current
        if (!scroller) return
        if (!carousel) {
            for (const tab of tabRefs.current) tab?.style.removeProperty("--tab-focus")
            return
        }
        const length = items.length
        let frame = 0
        let settle: ReturnType<typeof setTimeout> | undefined
        let nearest = 0
        // getBoundingClientRect, not offsetLeft: the tabs are scaled, and a
        // scaled box keeps its centre, which is all this measures.
        const centreOf = (tab: HTMLButtonElement) => {
            const box = tab.getBoundingClientRect()
            return box.left + box.width / 2
        }
        const paint = () => {
            frame = 0
            const tabs = tabRefs.current
            const middle = scroller.getBoundingClientRect().left + scroller.clientWidth / 2
            const distances = tabs.map((tab) => (tab ? Math.abs(centreOf(tab) - middle) : Infinity))
            nearest = distances.reduce((best, distance, index) => (distance < distances[best] ? index : best), 0)
            tabs.forEach((tab, index) => {
                if (!tab) return
                // Two tabs away is fully out of focus, so the one either side
                // of the middle is only half out of it and sharpens the whole
                // way in as it is swiped towards the middle.
                const focus = index === nearest ? 0 : Math.min(1, distances[index] / (2 * (tab.offsetWidth || 1)))
                tab.style.setProperty("--tab-focus", String(focus))
            })
        }
        const onScroll = () => {
            if (!frame) frame = requestAnimationFrame(paint)
            clearTimeout(settle)
            settle = setTimeout(() => {
                // Only a swipe of the visitor's own picks a company, never the
                // row placing itself or stepping round the loop.
                if (!swipedRef.current) return
                swipedRef.current = false
                // Whichever copy it settled on, it settled on that company.
                setActiveId(items[nearest % length].id)
                // Then step back onto the middle copy, by whole copies, so
                // nothing moves on screen: the row has come to rest, and the
                // swipe that follows has the same slack again either way.
                const tabs = tabRefs.current
                const head = tabs[0]
                const first = tabs[length]
                const block = head && first ? centreOf(first) - centreOf(head) : 0
                const copy = Math.floor(nearest / length)
                if (block > 1 && copy !== MIDDLE_COPY) scroller.scrollLeft -= (copy - MIDDLE_COPY) * block
            }, 140)
        }
        const onSwipe = () => {
            swipedRef.current = true
        }
        paint()
        scroller.addEventListener("scroll", onScroll, { passive: true })
        for (const event of SWIPES) scroller.addEventListener(event, onSwipe, { passive: true })
        return () => {
            scroller.removeEventListener("scroll", onScroll)
            for (const event of SWIPES) scroller.removeEventListener(event, onSwipe)
            clearTimeout(settle)
            if (frame) cancelAnimationFrame(frame)
        }
    }, [carousel, items])

    // Picking a company (tap, arrow key, or the page opening on the first one
    // with details) glides it into the middle of the row — always its copy in
    // the middle of the loop, which is the copy the row rests on, so the glide
    // is never longer than the row itself. scrollTo on the row, never
    // scrollIntoView, which would scroll the page under Lenis as well.
    useEffect(() => {
        const scroller = scrollerRef.current
        const target = tabRefs.current[base + activeIndex]
        if (!scroller || !target || !carousel) return
        const box = target.getBoundingClientRect()
        const middle = scroller.getBoundingClientRect().left + scroller.clientWidth / 2
        const left = scroller.scrollLeft + (box.left + box.width / 2 - middle)
        if (Math.abs(left - scroller.scrollLeft) < 1) return
        const glide = placedRef.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches
        scroller.scrollTo({ left, behavior: glide ? "smooth" : "auto" })
        placedRef.current = true
        // eslint-disable-next-line react-hooks/exhaustive-deps -- re-centre on the selected company, not on every render
    }, [activeIndex, carousel])

    if (!items.length) return null

    const focusTab = (index: number) => {
        const next = (index + items.length) % items.length
        setActiveId(items[next].id)
        tabRefs.current[base + next]?.focus()
    }

    const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
        const moves: Record<string, number> = { ArrowRight: activeIndex + 1, ArrowLeft: activeIndex - 1, Home: 0, End: items.length - 1 }
        if (event.key in moves) {
            event.preventDefault()
            focusTab(moves[event.key])
        }
    }

    return (
        <div className="rounded-t-[2.524cqw] bg-pf-panel px-[2.526cqw] pt-[1.684cqw] pb-[5.16cqw] @max-2xl/screen:rounded-t-2xl @max-2xl/screen:px-4 @max-2xl/screen:pt-3 @max-2xl/screen:pb-7">
            {items.length > 1 && (
                <div
                    ref={scrollerRef}
                    className={cn(
                        "[scrollbar-width:none] @max-2xl/screen:-mx-4 @max-2xl/screen:overflow-x-auto @max-2xl/screen:px-4 [&::-webkit-scrollbar]:hidden",
                        // The out-of-focus tabs melt into the panel at both
                        // edges instead of being cut off by it.
                        carousel && "snap-x snap-mandatory overscroll-x-contain [mask-image:linear-gradient(to_right,transparent,#000_6%,#000_94%,transparent)]"
                    )}
                >
                    <div
                        role="tablist"
                        aria-label="Experience"
                        className="relative mx-auto flex w-max gap-[3.79cqw] rounded-[1.263cqw] bg-pf-track p-[0.421cqw] @max-2xl/screen:gap-1 @max-2xl/screen:rounded-xl @max-2xl/screen:p-1"
                    >
                        {!carousel && capsule && (
                            <span
                                aria-hidden
                                className={cn(
                                    "absolute top-[0.421cqw] bottom-[0.421cqw] left-0 rounded-[0.842cqw] bg-pf-raised @max-2xl/screen:top-1 @max-2xl/screen:bottom-1 @max-2xl/screen:rounded-lg",
                                    capsule.animate && "transition-[translate,width] duration-500 ease-(--ease-pf)"
                                )}
                                style={{ translate: `${capsule.x}px 0`, width: capsule.width }}
                            />
                        )}
                        {Array.from({ length: copies }, (_, copy) =>
                            items.map((item, index) => {
                                const node = copy * items.length + index
                                // Only the middle copy is the real tab list.
                                const real = copy === (carousel ? MIDDLE_COPY : 0)
                                const selected = index === activeIndex
                                return (
                                    <button
                                        key={`${copy}-${item.id}`}
                                        ref={(element) => {
                                            tabRefs.current[node] = element
                                            return () => {
                                                tabRefs.current[node] = null
                                            }
                                        }}
                                        type="button"
                                        role={real ? "tab" : undefined}
                                        aria-hidden={!real || undefined}
                                        id={real ? `${baseId}-tab-${item.id}` : undefined}
                                        aria-selected={real ? selected : undefined}
                                        aria-controls={real ? `${baseId}-panel-${item.id}` : undefined}
                                        tabIndex={real && selected ? 0 : -1}
                                        onClick={() => setActiveId(item.id)}
                                        onKeyDown={real ? onKeyDown : undefined}
                                        className={cn(
                                            "relative h-[3.684cqw] rounded-[0.842cqw] px-[2.526cqw] text-[1.684cqw] whitespace-nowrap transition-colors duration-300",
                                            // 44px on the stacked (phone) screen: the
                                            // design's 35px row is under the comfortable
                                            // tap size, and these are the screen's only
                                            // controls.
                                            "@max-2xl/screen:h-11 @max-2xl/screen:rounded-lg @max-2xl/screen:px-4 @max-2xl/screen:text-[15px]",
                                            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pf-lilac",
                                            selected ? "text-pf-cream" : "text-pf-dim hover:text-pf-cream",
                                            !carousel && selected && !capsule && "bg-pf-raised",
                                            // Colours follow the scroll, frame by
                                            // frame, so they must not lag behind it.
                                            carousel && "snap-center transition-none"
                                        )}
                                        style={carousel ? FOCUS_FALLOFF : undefined}
                                    >
                                        {item.company}
                                    </button>
                                )
                            })
                        )}
                    </div>
                </div>
            )}

            {/* All the panels share one grid cell, so the tallest one sets the
                height for every company. `visibility: hidden` (not `display`,
                which would collapse the cell) keeps the unselected ones out of
                the accessibility tree, the tab order and find-in-page; `inert`
                covers pointer events and legacy focus on top of that. */}
            <div className="mt-[3.83cqw] grid @max-2xl/screen:mt-6">
                {items.map((item, index) => {
                    const selected = index === activeIndex
                    return (
                        <div
                            key={item.id}
                            role={items.length > 1 ? "tabpanel" : undefined}
                            id={`${baseId}-panel-${item.id}`}
                            aria-labelledby={items.length > 1 ? `${baseId}-tab-${item.id}` : undefined}
                            inert={!selected || undefined}
                            aria-hidden={!selected || undefined}
                            className={cn("[grid-area:1/1]", !selected && "invisible")}
                        >
                            {/* Keyed on selection, so becoming the selected company
                                remounts the panel and replays its column entrance. */}
                            <ExperiencePanel key={selected ? "selected" : "idle"} item={item} />
                        </div>
                    )
                })}
            </div>
        </div>
    )
}

// How far out of focus a tab is drawn, from --tab-focus (0 = the company in
// the middle of the row, 1 = a tab's width or more away from it). CSS does the
// mixing, so the scroll handler only ever writes one number per tab.
const FOCUS_FALLOFF = {
    filter: "blur(calc(var(--tab-focus, 0) * 1.4px))",
    opacity: "calc(1 - var(--tab-focus, 0) * 0.35)",
    scale: "calc(1 - var(--tab-focus, 0) * 0.05)",
    // The capsule of the wide row, carried by the tab in the middle itself:
    // it can't glide between copies of the same tab, and under the thumb it
    // belongs to wherever the row has been dragged to, not to the last tap.
    backgroundColor: "color-mix(in oklab, var(--color-pf-raised) calc((1 - var(--tab-focus, 0)) * 100%), transparent)",
    color: "color-mix(in oklab, var(--color-pf-cream) calc((1 - var(--tab-focus, 0)) * 100%), var(--color-pf-dim))",
} as CSSProperties

// Copies of the row that make the loop: the one the row rests on, and two of
// slack each way, so even a hard fling lands well inside the track.
const LOOP_COPIES = 5
const MIDDLE_COPY = 2

// What counts as the visitor moving the row themselves.
const SWIPES = ["pointerdown", "touchstart", "wheel", "keydown"] as const

// Whether the client has sent this company's details yet.
function hasDetails(item: Experience) {
    return Boolean(item.role || item.period || item.responsibilities?.length || item.software || item.skills)
}

// One company: role and period, responsibilities, software and skills, in
// the design's three columns — or the placeholder until the client sends
// the details.
function ExperiencePanel({ item }: { item: Experience }) {
    if (!hasDetails(item)) {
        // Centred in the height the longest entry sets, rather than sitting
        // at the top of an otherwise empty panel.
        return (
            <div className="flex h-full items-center justify-center">
                <p className={cn(COLUMN_IN, "py-[6cqw] text-center text-[1.474cqw] text-pf-dim @max-2xl/screen:py-10 @max-2xl/screen:text-sm")}>
                    Details for {item.company} are coming soon.
                </p>
            </div>
        )
    }

    return (
        <div className="grid grid-cols-[273fr_276.67fr_273fr] gap-[2.526cqw] tracking-[-0.015em] @max-2xl/screen:grid-cols-1 @max-2xl/screen:gap-7">
            <div className={cn(COLUMN_IN, "flex flex-col gap-[1.4cqw] @max-2xl/screen:gap-3")}>
                <Label>Official Role</Label>
                <div className="flex flex-col gap-[3.9cqw] @max-2xl/screen:gap-3">
                    {item.role && <p className="max-w-[16ch] whitespace-pre-line text-[2.526cqw] leading-[1.29] font-medium text-pf-cream @max-2xl/screen:text-[22px]">{item.role}</p>}
                    {item.period && <p className="text-[2.105cqw] leading-[1.3] font-medium text-pf-cream @max-2xl/screen:text-lg">{item.period}</p>}
                </div>
            </div>

            {Boolean(item.responsibilities?.length) && (
                <div className={cn(COLUMN_IN, "flex flex-col gap-[1.4cqw] delay-75 @max-2xl/screen:gap-3")}>
                    <Label>Responsibilities</Label>
                    <ul className="flex flex-col gap-[1.37cqw] text-[1.474cqw] leading-[1.5] text-pf-strong @max-2xl/screen:gap-3 @max-2xl/screen:text-sm">
                        {item.responsibilities!.map((line) => (
                            <li key={line}>{line}</li>
                        ))}
                    </ul>
                </div>
            )}

            {(item.software || item.skills) && (
                <div className={cn(COLUMN_IN, "flex flex-col gap-[2.7cqw] delay-150 @max-2xl/screen:gap-7")}>
                    {item.software && (
                        <div className="flex flex-col gap-[1.4cqw] @max-2xl/screen:gap-3">
                            <Label>Softwares</Label>
                            <p className="text-[1.474cqw] leading-[1.5] text-pf-strong @max-2xl/screen:text-sm">{item.software}</p>
                        </div>
                    )}
                    {item.skills && (
                        <div className="flex flex-col gap-[1.4cqw] @max-2xl/screen:gap-3">
                            <Label>Skills used</Label>
                            <p className="text-[1.474cqw] leading-[1.5] text-pf-strong @max-2xl/screen:text-sm">{item.skills}</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}

// Each column of a newly selected company fades up, a beat after the last
// (tw-animate-css; `fill-mode-both` holds the start state during the delay).
const COLUMN_IN = "animate-in fade-in-0 slide-in-from-bottom-2 fill-mode-both duration-500 ease-(--ease-pf)"

const Label = ({ children }: { children: string }) => (
    <h3 className="text-[1.684cqw] leading-[1.31] font-normal text-pf-dim @max-2xl/screen:text-[15px]">{children}</h3>
)
