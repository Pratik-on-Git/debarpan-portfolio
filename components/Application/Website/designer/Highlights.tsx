"use client"

import { useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import Image from "next/image"
import { ChevronLink, ProjectButton } from "@/components/Application/Website/portfolio/Pill"
import RevealLines from "@/components/Application/Website/portfolio/RevealLines"
import { CARD, PAGE_FRAME, SECTION_BAND } from "@/components/Application/Website/portfolio/Section"
import { SECTION_TITLE } from "@/components/Application/Website/portfolio/SectionHeader"
import useFocusSection from "@/hooks/useFocusSection"
import { DESIGNER_CONTENT, type HighlightSlide, type PhoneRenders } from "@/lib/content/designer"
import { focusStep } from "@/lib/motion"
import { cn } from "@/lib/utils"
import { WEBSITE_WORKS } from "@/routes/WebsiteRoute"
import Artwork from "./Artwork"
import PhoneMockup from "./PhoneMockup"

const { highlights } = DESIGNER_CONTENT
const SWIPE_PX = 48
// "See all work" opens the Works index, which lists every project (the
// Behance profile is linked from the footer once lib/site.ts has it).
const SEE_ALL_HREF = WEBSITE_WORKS

// Section 3 ("Work"): "Get the highlights." — Apple-style gallery of 1180px
// cards in a row (20px apart). The next card peeks in from the right edge;
// the pager (‹ · dots · ›) sits 50px below.
// - No autoplay (moving content the visitor didn't ask for).
// - Ends don't wrap: the arrow at an end dims, as designed.
// - Buttons, dots, ← / → keys (on a card or the pager) and horizontal swipes
//   all change slides.
// - Off-screen cards are inert (not focusable, hidden from assistive tech).
// - Controls hide when there's only one slide; the section hides with none.
//
// Motion: the title rises out of its mask, and the gallery racks into
// focus as it scrolls up — scrubbed by the scroll itself (GSAP
// ScrollTrigger, see FocusController), so the card grows out of a blur as
// you bring it up the viewport and softens again if you scroll back, its
// copy still volatile for a beat after the frame has settled
// (`.pf-focus-step`, see "Portfolio motion"). Within a card,
// the copy and the visual are part of the slide change: the incoming
// card's headline, accent, description and button fade up one after
// another while its phones glide into place — the outgoing card's content
// steps back at once, so only one card ever "speaks", and the copy of the
// card arriving clears the same way it did on the first reveal.
export default function Highlights() {
    const slides = highlights.slides
    const [index, setIndex] = useState(0)
    const pointerStart = useRef<{ x: number; y: number } | null>(null)
    // Hands the gallery to FocusController from this component's own effect,
    // so its tweens only ever write to DOM React has already hydrated.
    const focusRef = useFocusSection()

    if (!slides.length) return null
    const current = Math.min(index, slides.length - 1)
    const many = slides.length > 1
    const go = (next: number) => setIndex(Math.min(slides.length - 1, Math.max(0, next)))

    const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
        if (!many) return
        if (event.key === "ArrowRight") go(current + 1)
        if (event.key === "ArrowLeft") go(current - 1)
    }

    const onPointerDown = (event: PointerEvent) => {
        pointerStart.current = { x: event.clientX, y: event.clientY }
    }
    const onPointerUp = (event: PointerEvent) => {
        const start = pointerStart.current
        pointerStart.current = null
        if (!start || !many) return
        const dx = event.clientX - start.x
        // Mostly-horizontal drags only, so vertical page scrolling never flips slides.
        if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(event.clientY - start.y) * 1.5) go(current + (dx < 0 ? 1 : -1))
    }

    return (
        <section id="work" aria-labelledby="highlights-title" className={cn("overflow-x-clip", SECTION_BAND)}>
            <div className={PAGE_FRAME}>
                <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
                    <RevealLines id="highlights-title" lines={[highlights.title]} className={SECTION_TITLE} />
                    <div data-reveal="up">
                        <ChevronLink href={SEE_ALL_HREF}>{highlights.seeAll}</ChevronLink>
                    </div>
                </div>

                <div
                    ref={focusRef}
                    data-focus
                    aria-roledescription={many ? "carousel" : undefined}
                    aria-label="Highlighted projects"
                    onKeyDown={onKeyDown}
                    className="@container mt-8 sm:mt-[50px]"
                >
                    <div
                        className="flex gap-5 transition-transform duration-[900ms] ease-(--ease-pf) touch-pan-y"
                        style={{ transform: `translateX(calc(${-current} * (100% + 1.25rem)))` }}
                        onPointerDown={onPointerDown}
                        onPointerUp={onPointerUp}
                        onPointerCancel={() => (pointerStart.current = null)}
                    >
                        {slides.map((slide, slideIndex) => (
                            <HighlightCard key={slide.id} slide={slide} active={slideIndex === current} position={`${slideIndex + 1} of ${slides.length}`} many={many} />
                        ))}
                    </div>
                </div>

                {many && (
                    <div data-reveal="up" onKeyDown={onKeyDown} className="mt-8 flex justify-center sm:mt-[50px]">
                        <div className="flex items-center gap-[11px]">
                            <PagerButton label="Previous project" disabled={current === 0} onClick={() => go(current - 1)}>
                                <ChevronLeftIcon className="size-5 transition-transform duration-300 ease-(--ease-pf) group-enabled:group-hover:-translate-x-0.5" strokeWidth={2.5} />
                            </PagerButton>
                            <div className="flex h-[54px] items-center gap-2 rounded-[28px] bg-pf-chip px-5 backdrop-blur-[2px]">
                                {slides.map((slide, dot) => (
                                    <button
                                        key={slide.id}
                                        type="button"
                                        onClick={() => go(dot)}
                                        aria-label={`Show ${slide.name}`}
                                        aria-current={dot === current ? "true" : undefined}
                                        className={cn(
                                            "h-2 rounded-full transition-[width,background-color] duration-500 ease-(--ease-pf) focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pf-lilac",
                                            dot === current ? "w-[50px] bg-pf-chip-ink" : "w-2 bg-pf-chip-dim hover:bg-[var(--pf-chip-dim-hover)]"
                                        )}
                                    />
                                ))}
                            </div>
                            <PagerButton label="Next project" disabled={current === slides.length - 1} onClick={() => go(current + 1)}>
                                <ChevronRightIcon className="size-5 transition-transform duration-300 ease-(--ease-pf) group-enabled:group-hover:translate-x-0.5" strokeWidth={2.5} />
                            </PagerButton>
                        </div>
                    </div>
                )}
            </div>
        </section>
    )
}

// Content inside a card: hidden (dropped 24px, transparent) while the card
// isn't the active one; staggered in when it becomes active. Leaving is
// instant-ish (no delay) so outgoing copy never lingers.
const ENTER = "transition-[opacity,translate] duration-700 ease-(--ease-pf) group-data-[active=false]/card:translate-y-6 group-data-[active=false]/card:opacity-0 group-data-[active=false]/card:delay-0"

// One 1180 × 670 card. Positions are the design's, in cqw of the card
// (px ÷ 11.8); phones stack the copy above a cropped visual. The design's
// 50px gaps are measured between cap heights (leading-trim), so as CSS
// margins between 60px line boxes they come out at ~27px.
function HighlightCard({ slide, active, position, many }: { slide: HighlightSlide; active: boolean; position: string; many: boolean }) {
    return (
        <div
            role={many ? "group" : undefined}
            aria-roledescription={many ? "slide" : undefined}
            aria-label={many ? `${position}: ${slide.name}` : undefined}
            inert={!active || undefined}
            data-active={active}
            className={cn(
                CARD,
                "group/card relative isolate flex w-full shrink-0 flex-col overflow-clip transition-opacity duration-700 md:block md:aspect-1180/670",
                active ? "opacity-100" : "opacity-40"
            )}
        >
            <CardVisual slide={slide} />

            <div className="relative z-10 px-6 pt-10 md:absolute md:top-[7.4cqw] md:left-[4.27cqw] md:w-[43cqw] md:p-0">
                <h3 style={focusStep(1)} className={cn(ENTER, "pf-focus-step text-[clamp(2rem,4.4cqw,3.25rem)] leading-[1.15] font-medium tracking-[-0.03em] text-pf-strong delay-100")}>
                    {slide.heading.map((line) => (
                        <span key={line} className="block">
                            {line}
                        </span>
                    ))}
                </h3>
                {slide.accent && (
                    <p
                        style={focusStep(2)}
                        className={cn(
                            ENTER,
                            "pf-focus-step mt-6 pb-[0.1em] text-[clamp(2rem,4.4cqw,3.25rem)] leading-[1.15] font-medium tracking-[-0.03em] pf-text-gradient delay-200 md:mt-[2.33cqw]"
                        )}
                    >
                        {slide.accent}
                    </p>
                )}
                <p
                    aria-live={active ? "polite" : undefined}
                    style={focusStep(3)}
                    className={cn(
                        ENTER,
                        "pf-focus-step mt-6 max-w-[440px] text-base leading-[1.3] tracking-[-0.015em] text-pf-subtle delay-300 md:mt-[2.29cqw] md:max-w-[37.3cqw] md:text-[clamp(0.95rem,1.7cqw,1.25rem)]"
                    )}
                >
                    <span className="sr-only">{slide.name}: </span>
                    {slide.description}
                </p>
            </div>

            <div style={focusStep(4)} className={cn(ENTER, "pf-focus-step relative z-10 mx-6 mt-8 self-start delay-[400ms] md:absolute md:top-[47.8cqw] md:left-[4.24cqw] md:m-0")}>
                <ProjectButton href={slide.href} label={highlights.cta} />
            </div>
        </div>
    )
}

function CardVisual({ slide }: { slide: HighlightSlide }) {
    const { visual } = slide
    if (visual.kind === "art") {
        // The design's card 2: a full-height image on the right 75% of the
        // card, fading into black from the left (black until 30%).
        return (
            <div aria-hidden className="relative order-last mt-8 aspect-square md:absolute md:inset-0 md:mt-0 md:aspect-auto">
                <div className="absolute inset-0 transition-[scale] duration-[1400ms] ease-(--ease-pf) group-data-[active=false]/card:scale-105 md:left-auto md:w-[74.96cqw]">
                    <Artwork art={visual.art} id={`highlight-${slide.id}`} sizes="(min-width: 768px) 75vw, 100vw" grain={1.6} className="absolute inset-0 h-full w-full" />
                </div>
                <div className="absolute inset-0 bg-[linear-gradient(180deg,var(--color-pf-card)_0%,transparent_55%)] md:right-auto md:w-[78.42cqw] md:bg-[linear-gradient(90deg,var(--color-pf-card)_30.43%,transparent_100%)]" />
            </div>
        )
    }
    if (visual.renders) return <PhoneRenderVisual renders={visual.renders} />
    return (
        <div aria-hidden className="relative order-last mt-8 h-[110cqw] overflow-hidden md:absolute md:inset-0 md:mt-0 md:h-auto">
            {/* Periwinkle → cobalt glow from the right (a gradient: the design's 330px blur is costly to paint). */}
            <div className="pf-glow-slide absolute inset-0" />
            <div className="absolute top-[-62cqw] left-[6cqw] w-[60cqw] transition-[opacity,translate] duration-[1100ms] ease-(--ease-pf) group-data-[active=false]/card:-translate-y-8 group-data-[active=false]/card:opacity-0 md:top-[-37.99cqw] md:left-[54.25cqw] md:w-[37.3cqw]">
                <PhoneMockup screen={visual.back} label={slide.name} variant="back" sizes="(min-width: 768px) 38vw, 60vw" />
            </div>
            <div className="absolute top-[16cqw] left-[38cqw] w-[58cqw] transition-[opacity,translate] delay-150 duration-[1100ms] ease-(--ease-pf) group-data-[active=false]/card:translate-x-12 group-data-[active=false]/card:translate-y-10 group-data-[active=false]/card:opacity-0 group-data-[active=false]/card:delay-0 md:top-[21.02cqw] md:left-[67.73cqw] md:w-[35.68cqw]">
                <PhoneMockup screen={visual.front} label={slide.name} sizes="(min-width: 768px) 36vw, 58vw" />
            </div>
        </div>
    )
}

// The design's own phone renders. Both files are already cut by the card's
// top, right and bottom edges, so they're placed in one box — the card's
// right-hand 556 × 670px (from x = 624) — in % of that box: from `md` the box
// sits there on the card, below it the same box spans the card's width, so
// the composition (and its crops) stays exactly the design's. Measured from
// the files: back phone body 440px wide = 869 image px, its left edge at
// 640px; front phone body at (799, 248), 2× its file.
const RENDER_BOX = "relative aspect-[556/670] w-full md:absolute md:top-0 md:right-0 md:aspect-auto md:h-full md:w-[47.12cqw]"

function PhoneRenderVisual({ renders }: { renders: PhoneRenders }) {
    return (
        <div aria-hidden className="relative order-last mt-8 md:absolute md:inset-0 md:mt-0">
            <div className="pf-glow-slide absolute inset-0" />
            <div className={RENDER_BOX}>
                <div className="absolute top-0 left-[0.17%] w-[89.28%] transition-[opacity,translate] duration-[1100ms] ease-(--ease-pf) group-data-[active=false]/card:-translate-y-8 group-data-[active=false]/card:opacity-0">
                    <Image src={renders.back.src} alt="" width={renders.back.width} height={renders.back.height} sizes="(min-width: 768px) 42vw, 90vw" className="h-auto w-full" />
                </div>
                <div className="absolute top-[34.93%] left-[28.99%] w-[70.95%] transition-[opacity,translate] delay-150 duration-[1100ms] ease-(--ease-pf) group-data-[active=false]/card:translate-x-12 group-data-[active=false]/card:translate-y-10 group-data-[active=false]/card:opacity-0 group-data-[active=false]/card:delay-0">
                    <Image src={renders.front.src} alt="" width={renders.front.width} height={renders.front.height} sizes="(min-width: 768px) 34vw, 71vw" className="h-auto w-full" />
                </div>
            </div>
        </div>
    )
}

// The design's arrows are solid: a filled circle carrying the inverse glyph
// (white with a black chevron on the dark page). Only the end of the rack
// drops back to the recessed chip look, so a dead arrow reads as unavailable
// rather than as a second kind of button.
function PagerButton({ label, disabled, onClick, children }: { label: string; disabled: boolean; onClick: () => void; children: ReactNode }) {
    return (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            aria-label={label}
            className="group flex size-[54px] items-center justify-center rounded-[28px] bg-pf-strong text-pf-canvas backdrop-blur-[2px] transition-[background-color,color,scale] duration-300 ease-(--ease-pf) hover:bg-pf-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pf-lilac active:scale-95 disabled:cursor-default disabled:bg-pf-chip disabled:text-pf-chip-dim disabled:hover:bg-pf-chip disabled:active:scale-100"
        >
            {children}
        </button>
    )
}
