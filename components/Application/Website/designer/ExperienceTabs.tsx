"use client"

import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react"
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
// Motion: one #212121 capsule glides between tabs (measured from the active
// tab, re-measured when the screen resizes) instead of jumping; the panel's
// columns then rise in one after another. Until the capsule is measured
// (server render, first paint) the active tab paints its own background, so
// there is never a frame without a highlight.
export default function ExperienceTabs({ items }: { items: Experience[] }) {
    const baseId = useId()
    const [activeId, setActiveId] = useState(items[0]?.id)
    const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
    const [capsule, setCapsule] = useState<{ x: number; width: number; animate: boolean } | null>(null)

    const activeIndex = Math.max(0, items.findIndex((item) => item.id === activeId))

    useLayoutEffect(() => {
        const tab = tabRefs.current[activeIndex]
        if (!tab) return
        const measure = (animate: boolean) => setCapsule({ x: tab.offsetLeft, width: tab.offsetWidth, animate })
        measure(capsule !== null)
        // Resizes (cqw sizing) snap the capsule without animating.
        const observer = new ResizeObserver(() => measure(false))
        observer.observe(tab)
        return () => observer.disconnect()
        // eslint-disable-next-line react-hooks/exhaustive-deps -- re-measure only when the active tab changes
    }, [activeIndex])

    if (!items.length) return null
    const active = items[activeIndex]

    const focusTab = (index: number) => {
        const next = (index + items.length) % items.length
        setActiveId(items[next].id)
        tabRefs.current[next]?.focus()
    }

    const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
        const moves: Record<string, number> = { ArrowRight: activeIndex + 1, ArrowLeft: activeIndex - 1, Home: 0, End: items.length - 1 }
        if (event.key in moves) {
            event.preventDefault()
            focusTab(moves[event.key])
        }
    }

    const hasDetails = Boolean(active.role || active.period || active.responsibilities?.length || active.software || active.skills)

    return (
        <div className="rounded-t-[2.524cqw] bg-pf-panel px-[2.526cqw] pt-[1.684cqw] pb-[5.16cqw] @max-2xl/screen:rounded-t-2xl @max-2xl/screen:px-4 @max-2xl/screen:pt-3 @max-2xl/screen:pb-7">
            {items.length > 1 && (
                <div className="[scrollbar-width:none] @max-2xl/screen:-mx-4 @max-2xl/screen:overflow-x-auto @max-2xl/screen:px-4 [&::-webkit-scrollbar]:hidden">
                    <div
                        role="tablist"
                        aria-label="Experience"
                        className="relative mx-auto flex w-max gap-[3.79cqw] rounded-[1.263cqw] bg-black p-[0.421cqw] @max-2xl/screen:gap-1 @max-2xl/screen:rounded-xl @max-2xl/screen:p-1"
                    >
                        {capsule && (
                            <span
                                aria-hidden
                                className={cn(
                                    "absolute top-[0.421cqw] bottom-[0.421cqw] left-0 rounded-[0.842cqw] bg-pf-raised @max-2xl/screen:top-1 @max-2xl/screen:bottom-1 @max-2xl/screen:rounded-lg",
                                    capsule.animate && "transition-[translate,width] duration-500 ease-(--ease-pf)"
                                )}
                                style={{ translate: `${capsule.x}px 0`, width: capsule.width }}
                            />
                        )}
                        {items.map((item, index) => {
                            const selected = index === activeIndex
                            return (
                                <button
                                    key={item.id}
                                    ref={(node) => {
                                        tabRefs.current[index] = node
                                    }}
                                    type="button"
                                    role="tab"
                                    id={`${baseId}-tab-${item.id}`}
                                    aria-selected={selected}
                                    aria-controls={`${baseId}-panel`}
                                    tabIndex={selected ? 0 : -1}
                                    onClick={() => setActiveId(item.id)}
                                    onKeyDown={onKeyDown}
                                    className={cn(
                                        "relative h-[3.684cqw] rounded-[0.842cqw] px-[2.526cqw] text-[1.684cqw] whitespace-nowrap transition-colors duration-300",
                                        "@max-2xl/screen:h-[35px] @max-2xl/screen:rounded-lg @max-2xl/screen:px-4 @max-2xl/screen:text-[15px]",
                                        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pf-lilac",
                                        selected ? "text-pf-cream" : "text-pf-dim hover:text-pf-cream",
                                        selected && !capsule && "bg-pf-raised"
                                    )}
                                >
                                    {item.company}
                                </button>
                            )
                        })}
                    </div>
                </div>
            )}

            <div
                role={items.length > 1 ? "tabpanel" : undefined}
                id={`${baseId}-panel`}
                aria-labelledby={items.length > 1 ? `${baseId}-tab-${active.id}` : undefined}
                key={active.id}
                className="mt-[3.83cqw] @max-2xl/screen:mt-6"
            >
                {hasDetails ? (
                    <div className="grid grid-cols-[273fr_276.67fr_273fr] gap-[2.526cqw] tracking-[-0.015em] @max-2xl/screen:grid-cols-1 @max-2xl/screen:gap-7">
                        <div className={cn(COLUMN_IN, "flex flex-col gap-[1.4cqw] @max-2xl/screen:gap-3")}>
                            <Label>Official Role</Label>
                            <div className="flex flex-col gap-[3.9cqw] @max-2xl/screen:gap-3">
                                {active.role && (
                                    <p className="max-w-[16ch] text-[2.526cqw] leading-[1.29] font-medium text-pf-cream @max-2xl/screen:text-[22px]">{active.role}</p>
                                )}
                                {active.period && <p className="text-[2.105cqw] leading-[1.3] font-medium text-pf-cream @max-2xl/screen:text-lg">{active.period}</p>}
                            </div>
                        </div>

                        {Boolean(active.responsibilities?.length) && (
                            <div className={cn(COLUMN_IN, "flex flex-col gap-[1.4cqw] delay-75 @max-2xl/screen:gap-3")}>
                                <Label>Responsibilities</Label>
                                <ul className="flex flex-col gap-[1.37cqw] text-[1.474cqw] leading-[1.5] text-white @max-2xl/screen:gap-3 @max-2xl/screen:text-sm">
                                    {active.responsibilities!.map((line) => (
                                        <li key={line}>{line}</li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {(active.software || active.skills) && (
                            <div className={cn(COLUMN_IN, "flex flex-col gap-[2.7cqw] delay-150 @max-2xl/screen:gap-7")}>
                                {active.software && (
                                    <div className="flex flex-col gap-[1.4cqw] @max-2xl/screen:gap-3">
                                        <Label>Softwares</Label>
                                        <p className="text-[1.474cqw] leading-[1.5] text-white @max-2xl/screen:text-sm">{active.software}</p>
                                    </div>
                                )}
                                {active.skills && (
                                    <div className="flex flex-col gap-[1.4cqw] @max-2xl/screen:gap-3">
                                        <Label>Skills used</Label>
                                        <p className="text-[1.474cqw] leading-[1.5] text-white @max-2xl/screen:text-sm">{active.skills}</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                ) : (
                    <p className={cn(COLUMN_IN, "py-[6cqw] text-center text-[1.474cqw] text-pf-dim @max-2xl/screen:py-10 @max-2xl/screen:text-sm")}>
                        Details for {active.company} are coming soon.
                    </p>
                )}
            </div>
        </div>
    )
}

// Each column of a newly selected company fades up, a beat after the last
// (tw-animate-css; `fill-mode-both` holds the start state during the delay).
const COLUMN_IN = "animate-in fade-in-0 slide-in-from-bottom-2 fill-mode-both duration-500 ease-(--ease-pf)"

const Label = ({ children }: { children: string }) => (
    <h3 className="text-[1.684cqw] leading-[1.31] font-normal text-pf-dim @max-2xl/screen:text-[15px]">{children}</h3>
)
