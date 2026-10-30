"use client"

import { useId, useRef, useState, type KeyboardEvent } from "react"
import type { Experience } from "@/lib/content/designer"
import { cn } from "@/lib/utils"

// Company tabs + role details inside the device screen.
// WAI-ARIA tabs: arrow keys / Home / End move between companies (roving
// tabindex, automatic activation). Entries without details yet show a
// "coming soon" panel; empty blocks (no software, no skills…) are omitted.
export default function ExperienceTabs({ items }: { items: Experience[] }) {
    const baseId = useId()
    const [activeId, setActiveId] = useState(items[0]?.id)
    const tabRefs = useRef<(HTMLButtonElement | null)[]>([])

    if (!items.length) return null
    const activeIndex = Math.max(0, items.findIndex((item) => item.id === activeId))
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
        <div className="rounded-[clamp(14px,2.1cqw,24px)] bg-pf-panel px-4 pt-4 pb-8 sm:px-[clamp(16px,3.2cqw,36px)] sm:pt-4 sm:pb-12">
            {items.length > 1 && (
                <div className="-mx-4 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
                    <div role="tablist" aria-label="Experience" className="mx-auto flex w-max gap-1 rounded-xl bg-pf-tabs p-1 sm:gap-2 lg:gap-4">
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
                                        "h-[35px] rounded-lg px-4 text-[15px] whitespace-nowrap transition-colors duration-200 sm:px-6 sm:text-base",
                                        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pf-stone",
                                        selected ? "bg-pf-stone text-pf-cream" : "text-[#2d2d2d] hover:bg-black/[0.05]"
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
                className="mt-8 animate-in fade-in-0 duration-300 sm:mt-10"
            >
                {hasDetails ? (
                    <div className="grid gap-8 tracking-[-0.015em] md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
                        <div className="flex flex-col gap-6">
                            <Label>Official Role</Label>
                            <div className="flex flex-col gap-6 lg:gap-[50px]">
                                {active.role && <p className="max-w-[16ch] text-[22px] leading-[1.3] font-medium text-pf-umber sm:text-2xl">{active.role}</p>}
                                {active.period && <p className="text-lg font-medium text-pf-umber sm:text-xl">{active.period}</p>}
                            </div>
                        </div>

                        {Boolean(active.responsibilities?.length) && (
                            <div className="flex flex-col gap-6">
                                <Label>Responsibilities</Label>
                                <ul className="flex flex-col gap-4 text-sm leading-[1.5] text-black sm:gap-6">
                                    {active.responsibilities!.map((line) => (
                                        <li key={line}>{line}</li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {(active.software || active.skills) && (
                            <div className="flex flex-col gap-9">
                                {active.software && (
                                    <div className="flex flex-col gap-6">
                                        <Label>Softwares</Label>
                                        <p className="text-sm leading-[1.5] text-black">{active.software}</p>
                                    </div>
                                )}
                                {active.skills && (
                                    <div className="flex flex-col gap-6">
                                        <Label>Skills used</Label>
                                        <p className="text-sm leading-[1.5] text-black">{active.skills}</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                ) : (
                    <p className="py-10 text-center text-sm text-black/50">Details for {active.company} are coming soon.</p>
                )}
            </div>
        </div>
    )
}

const Label = ({ children }: { children: string }) => <h3 className="text-base font-normal text-black/50">{children}</h3>
