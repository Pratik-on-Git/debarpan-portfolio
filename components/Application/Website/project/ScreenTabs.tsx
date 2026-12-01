"use client"

import { useId, useState } from "react"
import Image from "next/image"
import ContentPending from "@/components/Application/Website/portfolio/ContentPending"
import type { ScreenTab } from "@/lib/content/projects"
import { revealDelay } from "@/lib/motion"
import { cn } from "@/lib/utils"

// The design's page switcher (Urban Guest): a 552 × 58 pill track holding
// one pill per page — the selected one on the raised surface in cream, the
// rest dim — over the full-page screenshot in the same cream-bezelled frame
// as the laptop (4px bezel, 50px radius), minus the notch, because a page
// is taller than a screen and scrolls inside its own box.
//
// An ARIA tab list: ←/→ move between tabs (the browser's own roving focus
// is kept simple here — every tab stays focusable, and selection follows
// focus, which is what a tab list that shows a picture should do). A page
// whose screenshot hasn't arrived says so instead of showing an empty frame.
//
// Motion: the track and the frame lift in with the scroll reveal, and the
// screenshot settles from 108% into the frame on every change of tab.
export default function ScreenTabs({ tabs, projectName }: { tabs: ScreenTab[]; projectName: string }) {
    const base = useId()
    const [current, setCurrent] = useState(tabs[0]?.id)
    const active = tabs.find((tab) => tab.id === current) ?? tabs[0]
    if (!active) return null

    const move = (step: number) => {
        const index = tabs.findIndex((tab) => tab.id === active.id)
        const next = tabs[(index + step + tabs.length) % tabs.length]
        setCurrent(next.id)
        document.getElementById(`${base}-${next.id}`)?.focus()
    }

    return (
        <div className="flex flex-col gap-6">
            <div data-reveal="up" className="flex justify-center">
                <div
                    role="tablist"
                    aria-label={`${projectName} pages`}
                    className="flex max-w-full items-center gap-1 overflow-x-auto rounded-[29px] border border-pf-edge bg-pf-pill p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                >
                    {tabs.map((tab) => {
                        const selected = tab.id === active.id
                        return (
                            <button
                                key={tab.id}
                                id={`${base}-${tab.id}`}
                                type="button"
                                role="tab"
                                aria-selected={selected}
                                aria-controls={`${base}-${tab.id}-panel`}
                                onClick={() => setCurrent(tab.id)}
                                onKeyDown={(event) => {
                                    if (event.key === "ArrowRight") move(1)
                                    else if (event.key === "ArrowLeft") move(-1)
                                    else return
                                    event.preventDefault()
                                }}
                                className={cn(
                                    "shrink-0 rounded-3xl px-6 py-3 text-base leading-[1.31] whitespace-nowrap transition-colors duration-300 ease-(--ease-pf) sm:px-[50px]",
                                    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pf-lilac",
                                    selected ? "bg-pf-raised font-medium text-pf-cream" : "text-pf-dim hover:text-pf-ink"
                                )}
                            >
                                {tab.label}
                            </button>
                        )
                    })}
                </div>
            </div>

            {tabs.map((tab) => (
                <div key={tab.id} id={`${base}-${tab.id}-panel`} role="tabpanel" aria-labelledby={`${base}-${tab.id}`} hidden={tab.id !== active.id}>
                    {tab.image ? (
                        <div data-reveal="lift" style={revealDelay(120)} className="@container">
                            <div className="relative overflow-hidden rounded-[4.24cqw] border-[max(2px,0.34cqw)] border-pf-accent-ink bg-white pf-light:ring-1 pf-light:ring-(--pf-ring)">
                                {/* The page is taller than a screen, so the frame keeps the
                                    screenshot's own ratio instead of cropping it. */}
                                <div className="pf-settle">
                                    <Image
                                        key={tab.id}
                                        src={tab.image.src}
                                        alt={tab.image.alt}
                                        width={tab.image.width}
                                        height={tab.image.height}
                                        sizes="(min-width: 1280px) 1172px, calc(100vw - 32px)"
                                        className="h-auto w-full"
                                    />
                                </div>
                            </div>
                        </div>
                    ) : (
                        <ContentPending label={`The ${tab.label} screens are on their way.`} />
                    )}
                </div>
            ))}
        </div>
    )
}
