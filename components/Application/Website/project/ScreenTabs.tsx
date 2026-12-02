"use client"

import { useEffect, useId, useRef, useState, type RefObject } from "react"
import Image from "next/image"
import { useLenis } from "lenis/react"
import ContentPending from "@/components/Application/Website/portfolio/ContentPending"
import type { CodedPage, ScreenTab } from "@/lib/content/projects"
import { revealDelay } from "@/lib/motion"
import { cn } from "@/lib/utils"
import UrbanGuestAirBedInfo from "./urban-guest/UrbanGuestAirBedInfo"
import UrbanGuestAirBeds from "./urban-guest/UrbanGuestAirBeds"
import UrbanGuestHome from "./urban-guest/UrbanGuestHome"
import { markProgrammaticScroll } from "@/lib/scrollIntent"

// The design's page switcher (Urban Guest): a 552 × 58 pill track holding
// one pill per page — the selected one on the raised surface in cream, the
// rest dim — over the page in the same cream-bezelled frame as the laptop
// (4px bezel, 50px radius), minus the notch, because a page is taller than
// a screen.
//
// A page is either a full-length screenshot or, when the tab names a
// `page`, rebuilt in markup (see CODED_PAGES); a coded page can open
// another tab (Urban Guest's "Explore Air Beds" → Air Beds) and moves focus
// to the new tab.
//
// The switcher is sticky for the length of the section: under the local
// nav, or under the floating header while that's showing (.pf-sticky-sub),
// on a shadow while pinned. Changing page from down in the section glides
// back to its start first, so the reader never lands mid-way down a
// shorter page.
//
// An ARIA tab list: ←/→ move between tabs (the browser's own roving focus
// is kept simple here — every tab stays focusable, and selection follows
// focus, which is what a tab list that shows a picture should do). A page
// that hasn't arrived says so instead of showing an empty frame.
//
// Motion: the track and the frame lift in with the scroll reveal, and the
// page settles from 108% into the frame on every change of tab.
const CODED_PAGES: Record<CodedPage, typeof UrbanGuestHome> = {
    "urban-guest-air-beds": UrbanGuestAirBeds,
    "urban-guest-air-bed-info": UrbanGuestAirBedInfo,
    "urban-guest-home": UrbanGuestHome,
}

// Whether the sticky switcher is pinned: the section has scrolled up past
// the switcher's sticky offset (which is CSS's, read back each time — it
// changes with the header). Checked on scroll, once per frame.
function useStuck(rootRef: RefObject<HTMLElement | null>, switcherRef: RefObject<HTMLElement | null>) {
    const [stuck, setStuck] = useState(false)
    useEffect(() => {
        let frame = 0
        const check = () => {
            frame = 0
            const root = rootRef.current
            const switcher = switcherRef.current
            if (!root || !switcher) return
            const offset = parseFloat(getComputedStyle(switcher).top) || 0
            setStuck(root.getBoundingClientRect().top < offset - 1 && switcher.getBoundingClientRect().bottom < root.getBoundingClientRect().bottom - 1)
        }
        const onScroll = () => {
            if (!frame) frame = requestAnimationFrame(check)
        }
        check()
        window.addEventListener("scroll", onScroll, { passive: true })
        window.addEventListener("resize", onScroll)
        return () => {
            cancelAnimationFrame(frame)
            window.removeEventListener("scroll", onScroll)
            window.removeEventListener("resize", onScroll)
        }
    }, [rootRef, switcherRef])
    return stuck
}

export default function ScreenTabs({ tabs, projectName }: { tabs: ScreenTab[]; projectName: string }) {
    const base = useId()
    const lenis = useLenis()
    const rootRef = useRef<HTMLDivElement>(null)
    const switcherRef = useRef<HTMLDivElement>(null)
    const [current, setCurrent] = useState(tabs[0]?.id)
    const stuck = useStuck(rootRef, switcherRef)
    const active = tabs.find((tab) => tab.id === current) ?? tabs[0]
    if (!active) return null

    const focusTab = (id: string) => document.getElementById(`${base}-${id}`)?.focus({ preventScroll: true })

    // Changing page while scrolled into the section (from the stuck switcher,
    // or a link inside a page): the panel is about to change height under
    // the reader, so glide back to the section's start first (its id gives
    // it the global scroll-margin, which Lenis honours).
    const toSectionStart = () => {
        const root = rootRef.current
        if (!root || root.getBoundingClientRect().top >= 0) return
        markProgrammaticScroll()
        lenis?.scrollTo(root)
    }
    const select = (id: string) => {
        setCurrent(id)
        toSectionStart()
    }

    const move = (step: number) => {
        const index = tabs.findIndex((tab) => tab.id === active.id)
        const next = tabs[(index + step + tabs.length) % tabs.length]
        select(next.id)
        focusTab(next.id)
    }

    const openTab = (id: string) => {
        if (!tabs.some((tab) => tab.id === id)) return
        select(id)
        focusTab(id)
    }

    return (
        <div ref={rootRef} id={`${base}-pages`} className="flex flex-col gap-6">
            {/* Sticks while the pages scroll past (.pf-sticky-sub in
                globals.css), lifting onto a shadow once it's stuck. The
                reveal sits one level in: it owns `transition`, which would
                cancel the sticky offset's own. */}
            <div ref={switcherRef} data-stuck={stuck || undefined} className="group/switch pf-sticky-sub">
                <div data-reveal="up" className="flex justify-center">
                    <div
                        role="tablist"
                        aria-label={`${projectName} pages`}
                        className="flex max-w-full items-center gap-1 overflow-x-auto rounded-[29px] border border-pf-edge bg-pf-pill p-1 transition-shadow duration-500 ease-(--ease-pf) [scrollbar-width:none] group-data-stuck/switch:shadow-[0_12px_32px_rgba(0,0,0,0.45)] pf-light:group-data-stuck/switch:shadow-[0_12px_32px_rgba(0,0,0,0.14)] [&::-webkit-scrollbar]:hidden"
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
                                    onClick={() => select(tab.id)}
                                    onKeyDown={(event) => {
                                        if (event.key === "ArrowRight") move(1)
                                        else if (event.key === "ArrowLeft") move(-1)
                                        else return
                                        event.preventDefault()
                                    }}
                                    className={cn(
                                        "shrink-0 rounded-[24px] px-6 py-3 text-base leading-[1.31] whitespace-nowrap transition-colors duration-300 ease-(--ease-pf) sm:px-[50px]",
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
            </div>

            {tabs.map((tab) => {
                const Page = tab.page ? CODED_PAGES[tab.page] : null
                return (
                    <div key={tab.id} id={`${base}-${tab.id}-panel`} role="tabpanel" aria-labelledby={`${base}-${tab.id}`} hidden={tab.id !== active.id}>
                        {Page || tab.image ? (
                            <div data-reveal="lift" style={revealDelay(120)} className="@container">
                                <div className="relative overflow-hidden rounded-[4.24cqw] border-[max(2px,0.34cqw)] border-pf-accent-ink bg-white pf-light:ring-1 pf-light:ring-(--pf-ring)">
                                    {/* The page is taller than a screen, so the frame keeps the
                                        page's own height instead of cropping it. */}
                                    <div className="pf-settle">
                                        {Page ? (
                                            <Page onOpenTab={openTab} />
                                        ) : (
                                            tab.image && (
                                                <Image
                                                    src={tab.image.src}
                                                    alt={tab.image.alt}
                                                    width={tab.image.width}
                                                    height={tab.image.height}
                                                    sizes="(min-width: 1280px) 1172px, calc(100vw - 32px)"
                                                    className="h-auto w-full"
                                                />
                                            )
                                        )}
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <ContentPending label={`The ${tab.label} screens are on their way.`} />
                        )}
                    </div>
                )
            })}
        </div>
    )
}
