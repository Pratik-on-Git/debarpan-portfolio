"use client"

import { useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react"
import Image from "next/image"
import type { Feature } from "@/lib/content/projects"
import { cn } from "@/lib/utils"

type ServicesVisual = Extract<Feature["visual"], { kind: "services" }>

// The service toggle (Flexworx's "Service Toggle"), rebuilt from the design's
// browser mock-up and made live: a warm office photo inside a cream-edged
// frame, a pill switcher over the top and a headline + overview over the
// bottom. Picking a service glides the switcher's dark capsule and crossfades
// the headline and overview — the very interaction the feature is about.
//
// Scale: like FlexworxHome and the Urban Guest pages, `--spacing` is one
// design pixel of the 580px card (100cqw ÷ 580; FeatureRow's picture is the
// @container), so `w-781.21` is the design's px and the whole composition
// shrinks as one piece. The frame runs off the card's right edge, exactly as
// the Figma does. `CAP` is Figma's leading-trim (text boxes are cap height).
//
// The cream switcher, the dark pill and the warm photo are the client site's
// own materials, not theme colours, so the raw hex below stays fixed in both
// light and dark modes (like the laptop screenshots). Only the switcher's
// tabs are controls of this page; "Know more" is a picture of the site's
// button, with a hover nudge, not a link.
const CAP = "[text-box:trim-both_cap_alphabetic]"
const TEXT_SM = "text-[length:--spacing(11.569)] leading-[--spacing(15)]"

export default function ServiceToggle({ visual }: { visual: ServicesVisual }) {
    const { image, glow, services } = visual
    const [activeId, setActiveId] = useState(services[0]?.id)
    const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
    // The dark capsule is measured off the active tab, so it matches each
    // pill's own width as it glides (the three labels differ in length).
    const [capsule, setCapsule] = useState<{ x: number; width: number; animate: boolean } | null>(null)

    const activeIndex = Math.max(
        0,
        services.findIndex((service) => service.id === activeId)
    )

    useLayoutEffect(() => {
        const tab = tabRefs.current[activeIndex]
        if (!tab) return
        const measure = (animate: boolean) => setCapsule({ x: tab.offsetLeft, width: tab.offsetWidth, animate })
        measure(capsule !== null)
        // The card is sized in cqw, so a viewport resize moves the tabs; snap
        // the capsule to the new geometry without animating it.
        const observer = new ResizeObserver(() => measure(false))
        observer.observe(tab)
        return () => observer.disconnect()
        // eslint-disable-next-line react-hooks/exhaustive-deps -- re-measure only when the active tab changes
    }, [activeIndex])

    if (!services.length) return null

    const focusTab = (index: number) => {
        const next = (index + services.length) % services.length
        setActiveId(services[next].id)
        tabRefs.current[next]?.focus()
    }

    const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
        const moves: Record<string, number> = { ArrowRight: activeIndex + 1, ArrowLeft: activeIndex - 1, Home: 0, End: services.length - 1 }
        if (event.key in moves) {
            event.preventDefault()
            focusTab(moves[event.key])
        }
    }

    return (
        <div style={{ "--spacing": "calc(100cqw / 580)" } as CSSProperties} className="absolute inset-0 overflow-clip bg-[#060606] font-sans antialiased">
            {/* The pre-blurred photo bleeding warm rust light around the frame,
                as in the design (a 28px blur over the whole card). */}
            <Image src={glow.src} alt="" fill quality={65} sizes="(min-width: 1280px) 580px, (min-width: 768px) 46vw, 100vw" className="scale-110 object-cover opacity-90" />

            {/* "Frame 1410189480": the browser mock-up — a cream-edged, rounded
                panel that runs off the card's right edge. Its children are
                placed in the design's px from its own top-left. */}
            <div className="pf-settle absolute top-[--spacing(45)] left-[--spacing(41)] h-[--spacing(470)] w-[--spacing(781.21)] overflow-clip rounded-[--spacing(28)] border border-[rgba(255,252,225,0.23)] bg-[#F0F0F0]">
                <Image src={image.src} alt="" fill quality={88} sizes="(min-width: 1280px) 781px, (min-width: 768px) 62vw, 135vw" className="object-cover" />

                {/* "Rectangle 12114": the dark wash that darkens the lower band
                    so the cream headline and overview read over the bright
                    lamp and desk. The design's single rotated gradient is
                    measured off the export as a bottom-weighted wash plus a
                    stronger pool in the bottom-left corner. */}
                <span
                    aria-hidden
                    className="absolute inset-0 bg-[linear-gradient(to_top,rgba(0,0,0,0.92),rgba(0,0,0,0.45)_26%,transparent_58%),radial-gradient(130%_95%_at_18%_118%,rgba(0,0,0,0.65),transparent_62%)]"
                />

                {/* "Frame 1000012221": the cream pill switcher, centred near the
                    top. The dark capsule glides under the active service. */}
                <div
                    role="tablist"
                    aria-label="Flexworx services"
                    className="absolute top-[--spacing(36.15)] left-1/2 flex -translate-x-1/2 rounded-[--spacing(20.246)] bg-[#FBF8F1] p-[--spacing(2.892)]"
                >
                    {capsule && (
                        <span
                            aria-hidden
                            className={cn(
                                "absolute top-[--spacing(2.892)] bottom-[--spacing(2.892)] left-0 rounded-[--spacing(17.354)] bg-[#161616]",
                                capsule.animate && "transition-[translate,width] duration-500 ease-(--ease-pf)"
                            )}
                            style={{ translate: `${capsule.x}px 0`, width: capsule.width }}
                        />
                    )}
                    {services.map((service, index) => {
                        const selected = index === activeIndex
                        return (
                            <button
                                key={service.id}
                                ref={(node) => {
                                    tabRefs.current[index] = node
                                }}
                                type="button"
                                role="tab"
                                id={`service-tab-${service.id}`}
                                aria-selected={selected}
                                aria-controls="service-panel"
                                tabIndex={selected ? 0 : -1}
                                onClick={() => setActiveId(service.id)}
                                onKeyDown={onKeyDown}
                                className={cn(
                                    CAP,
                                    TEXT_SM,
                                    "relative rounded-[--spacing(17.354)] px-[--spacing(36.154)] py-[--spacing(13.738)] font-medium whitespace-nowrap transition-colors duration-300",
                                    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#161616]",
                                    selected ? "text-[#FFFCE1]" : "text-[#2D2D2D]",
                                    selected && !capsule && "bg-[#161616]"
                                )}
                            >
                                {service.tab}
                            </button>
                        )
                    })}
                </div>

                {/* "Frame 1410189481": the headline (left) and the overview +
                    "Know more" button (right), laid over the bottom of the
                    photo. Both swap with the active service. */}
                <div
                    role="tabpanel"
                    id="service-panel"
                    aria-labelledby={`service-tab-${services[activeIndex].id}`}
                    className="absolute bottom-[--spacing(36.154)] left-[--spacing(36.192)] flex w-[--spacing(708.615)] items-end justify-between gap-[--spacing(36.154)]"
                >
                    <h4
                        key={services[activeIndex].id}
                        className={cn(
                            CAP,
                            "max-w-[--spacing(300)] text-[length:--spacing(52.062)] leading-none font-normal tracking-[-0.05em] text-[#FFFCE1]",
                            "animate-in fade-in-0 slide-in-from-bottom-1 fill-mode-both duration-500 ease-(--ease-pf)"
                        )}
                    >
                        {services[activeIndex].title}
                    </h4>

                    <div className="flex w-[--spacing(325.385)] flex-col items-start gap-[--spacing(17.354)]">
                        <p key={services[activeIndex].id} className={cn(CAP, TEXT_SM, "animate-in fade-in-0 fill-mode-both duration-500 font-normal text-[#FFF6DF]")}>
                            {services[activeIndex].overview}
                        </p>
                        <span
                            aria-hidden
                            className="group/know flex items-center gap-[--spacing(7.231)] rounded-[--spacing(17.354)] border-[length:--spacing(0.723)] border-[rgba(254,245,224,0.3)] bg-black/15 px-[--spacing(17.354)] py-[--spacing(13.738)] transition-colors duration-500 ease-(--ease-pf) hover:bg-black/25"
                        >
                            <span className={cn(CAP, TEXT_SM, "font-medium text-[#FEF5E0]")}>Know more</span>
                            <svg
                                viewBox="0 0 6 12"
                                fill="none"
                                className="h-[--spacing(8.677)] w-[--spacing(4.338)] overflow-visible transition-transform duration-500 ease-(--ease-pf) group-hover/know:translate-x-[--spacing(2.5)]"
                            >
                                <path d="M0.72 0.72 5.28 6 0.72 11.28" stroke="#FEF5E0" strokeWidth="1.446" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </span>
                    </div>
                </div>
            </div>
        </div>
    )
}
