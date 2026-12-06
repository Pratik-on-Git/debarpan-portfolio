"use client"

import { useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type PointerEvent, type ReactNode } from "react"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import Emphasis from "@/components/Application/Website/portfolio/Emphasis"
import { ChevronLink, PillLabel, ProjectButton, pillClassName } from "@/components/Application/Website/portfolio/Pill"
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
    // Live-follow drag: `x`/`y` is the pointer's start, `dx` the current
    // horizontal offset once the gesture has committed to the row (`axis`),
    // applied on top of the index's own translateX so the card tracks the
    // pointer 1:1 until release, instead of only reacting to the final delta.
    const [drag, setDrag] = useState<{ x: number; y: number; dx: number; axis: "x" | "y" | null } | null>(null)
    const trackRef = useRef<HTMLDivElement>(null)
    const draggedRef = useRef(false)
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
        if (!many || (event.pointerType === "mouse" && event.button !== 0)) return
        // Capture is deliberately NOT taken here: a captured pointer retargets
        // the click to the track, so "View Project" (a descendant) never saw
        // it. It is taken in onPointerMove, once the gesture is a real swipe.
        draggedRef.current = false
        setDrag({ x: event.clientX, y: event.clientY, dx: 0, axis: null })
    }
    const onPointerMove = (event: PointerEvent) => {
        if (!drag) return
        const dx = event.clientX - drag.x
        const dy = event.clientY - drag.y
        // Decide the gesture's axis once it has moved enough to tell —
        // mostly-horizontal commits to the row, so vertical page scrolling
        // (on touch, handled natively by touch-pan-y) is never hijacked.
        let axis = drag.axis
        if (!axis && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) axis = Math.abs(dx) > Math.abs(dy) * 1.5 ? "x" : "y"
        if (axis === "x") {
            if (!event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.setPointerCapture(event.pointerId)
            event.preventDefault()
            draggedRef.current = true
        }
        // Rubber-band past either end instead of dragging past empty space.
        const overshoot = (current === 0 && dx > 0) || (current === slides.length - 1 && dx < 0)
        setDrag({ ...drag, dx: axis === "x" ? (overshoot ? dx * 0.35 : dx) : 0, axis })
    }
    const endDrag = (event: PointerEvent) => {
        if (!drag) return
        if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
        const width = trackRef.current?.offsetWidth || 0
        const threshold = Math.min(160, width * 0.18) || SWIPE_PX
        if (drag.axis === "x" && Math.abs(drag.dx) > threshold) go(current + (drag.dx < 0 ? 1 : -1))
        setDrag(null)
    }
    // A drag that moved the row shouldn't also fire the card's own link/button
    // underneath the pointer once it's released.
    const onClickCapture = (event: MouseEvent) => {
        if (!draggedRef.current) return
        draggedRef.current = false
        event.preventDefault()
        event.stopPropagation()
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
                        ref={trackRef}
                        className={cn(
                            "flex gap-5 touch-pan-y ease-(--ease-pf)",
                            drag ? "transition-none" : "transition-transform duration-[900ms]",
                            many && (drag ? "cursor-grabbing select-none" : "cursor-grab")
                        )}
                        style={{ transform: `translateX(calc(${-current} * (100% + 1.25rem) + ${drag?.axis === "x" ? drag.dx : 0}px))` }}
                        onPointerDown={onPointerDown}
                        onPointerMove={onPointerMove}
                        onPointerUp={endDrag}
                        onPointerCancel={endDrag}
                        onDragStart={(event) => event.preventDefault()}
                        onClickCapture={onClickCapture}
                    >
                        {slides.map((slide, slideIndex) => (
                            <HighlightCard key={slide.id} slide={slide} active={slideIndex === current} position={`${slideIndex + 1} of ${slides.length}`} many={many} />
                        ))}
                    </div>
                </div>

                {many && (
                    <div data-reveal="up" onKeyDown={onKeyDown} className="mt-8 flex justify-center sm:mt-[50px]">
                        {/* Phones shrink the whole pager (44px controls, a tighter
                            dot rack): at the design's 54px it needed 316px of row,
                            more than a 320px screen has, and the arrows were cut
                            off by the section's own clip. */}
                        <div className="flex items-center gap-2 sm:gap-[11px]">
                            <PagerButton label="Previous project" disabled={current === 0} onClick={() => go(current - 1)}>
                                <ChevronLeftIcon className="size-5 transition-transform duration-300 ease-(--ease-pf) group-enabled:group-hover:-translate-x-0.5" strokeWidth={2.5} />
                            </PagerButton>
                            <div className="flex h-11 items-center gap-1.5 rounded-[28px] bg-pf-chip px-3 backdrop-blur-[2px] sm:h-[54px] sm:gap-2 sm:px-5">
                                {slides.map((slide, dot) => (
                                    <button
                                        key={slide.id}
                                        type="button"
                                        onClick={() => go(dot)}
                                        aria-label={`Show ${slide.name}`}
                                        aria-current={dot === current ? "true" : undefined}
                                        className={cn(
                                            // The dot is 8px tall by design, which is
                                            // far too small to tap: an invisible
                                            // pseudo-element gives it a 44px-tall hit
                                            // area without moving anything.
                                            "relative h-2 rounded-full transition-[width,background-color] duration-500 ease-(--ease-pf) focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pf-lilac",
                                            // 3px, so neighbouring hit areas meet without
                                            // overlapping at the 6px phone gap.
                                            "after:absolute after:-inset-x-[3px] after:-inset-y-[18px] after:content-['']",
                                            dot === current ? "w-8 bg-pf-chip-ink sm:w-[50px]" : "w-2 bg-pf-chip-dim hover:bg-[var(--pf-chip-dim-hover)]"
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
// (px ÷ 11.8); phones and tablets stack the copy above a cropped visual — the
// designed absolute layout starts at `lg`, because scaled down to a 768px
// tablet the 1180/670 frame crowded the copy into the "View Project" pill.
// The design's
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
                "group/card relative isolate flex w-full shrink-0 flex-col overflow-clip transition-opacity duration-700 lg:block lg:aspect-1180/670",
                active ? "opacity-100" : "opacity-40"
            )}
        >
            <CardVisual slide={slide} />

            <div className="relative z-10 px-6 pt-10 lg:absolute lg:top-[7.4cqw] lg:left-[4.27cqw] lg:w-[43cqw] lg:p-0">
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
                            "pf-focus-step mt-6 pb-[0.1em] text-[clamp(2rem,4.4cqw,3.25rem)] leading-[1.15] font-medium tracking-[-0.03em] pf-text-gradient delay-200 lg:mt-[2.33cqw]"
                        )}
                    >
                        {slide.accent}
                    </p>
                )}
                <p
                    aria-live={active ? "polite" : undefined}
                    style={{ ...focusStep(3), ["--desc-w" as string]: `${slide.descriptionWidth ?? 37.3}cqw` } as CSSProperties}
                    className={cn(
                        ENTER,
                        "pf-focus-step mt-6 max-w-[440px] whitespace-pre-line text-base leading-[1.3] tracking-[-0.015em] text-pf-subtle delay-300 lg:mt-[2.29cqw] lg:max-w-(--desc-w) lg:text-[clamp(0.95rem,1.7cqw,1.25rem)]"
                    )}
                >
                    <span className="sr-only">{slide.name}: </span>
                    <Emphasis text={slide.description} />
                </p>
            </div>

            <div style={focusStep(4)} className={cn(ENTER, "pf-focus-step relative z-10 mx-6 mt-8 flex flex-wrap items-center gap-3 self-start delay-[400ms] sm:gap-4 lg:absolute lg:top-[47.8cqw] lg:left-[4.24cqw] lg:m-0")}>
                <ProjectButton href={slide.href} label={highlights.cta} pendingLabel={highlights.pendingCta} />
                {!slide.href && (
                    <Link href={SEE_ALL_HREF} className={pillClassName({ variant: "ghost" })}>
                        <PillLabel>{highlights.allWorks}</PillLabel>
                    </Link>
                )}
            </div>
        </div>
    )
}

function CardVisual({ slide }: { slide: HighlightSlide }) {
    const { visual } = slide
    if (visual.kind === "art") {
        // The design's card 2: a full-height image fading into black from the
        // left (black until 30%) — on the right 75% of the card, or, with
        // `fit: "full"` (a source photo sized to the whole card), edge to edge.
        const full = visual.fit === "full"
        const fade = visual.fade ?? 78.42
        return (
            <div aria-hidden className="relative order-last mt-8 aspect-square lg:absolute lg:inset-0 lg:mt-0 lg:aspect-auto">
                <div
                    className={cn(
                        "absolute inset-0 transition-[scale] duration-[1400ms] ease-(--ease-pf) group-data-[active=false]/card:scale-105",
                        !full && "lg:left-auto lg:w-[74.96cqw]"
                    )}
                >
                    <Artwork
                        art={visual.art}
                        id={`highlight-${slide.id}`}
                        // What the picture actually occupies, so the browser
                        // picks the right derivative. These only matter for an
                        // art image the optimizer handles (an `unoptimized`
                        // one ships its source with no srcset at all), and the
                        // card is never wider than 1180px — PAGE_FRAME caps at
                        // 1280 with 50px gutters. Declaring 100vw had the
                        // browser fetch the 1920-wide copy of the chamber
                        // photo, 903 KB, to paint 1180px of card; the honest
                        // figure gets the 1200-wide one at 422 KB. Below `lg`
                        // the visual stacks and fills the card, so it is the
                        // full width at every size.
                        sizes={
                            full
                                ? "(min-width: 1280px) 1180px, (min-width: 640px) calc(100vw - 100px), 100vw"
                                : "(min-width: 1280px) 885px, (min-width: 1024px) calc(74.96vw - 75px), (min-width: 640px) calc(100vw - 100px), 100vw"
                        }
                        grain={1.6}
                        className="absolute inset-0 h-full w-full"
                    />
                </div>
                <div
                    className={cn(
                        "absolute inset-0 bg-[linear-gradient(180deg,var(--fade-color)_0%,transparent_55%)] lg:right-auto lg:w-(--fade) lg:bg-[linear-gradient(90deg,var(--fade-color)_30.43%,transparent_100%)]",
                        full ? "[--fade-color:var(--color-pf-canvas)] pf-light:[--fade-color:var(--color-pf-card)]" : "[--fade-color:var(--color-pf-card)]"
                    )}
                    style={{ ["--fade" as string]: `${fade}cqw` } as CSSProperties}
                />
            </div>
        )
    }
    if (visual.renders) return <PhoneRenderVisual renders={visual.renders} />
    return (
        <div aria-hidden className="relative order-last mt-8 h-[110cqw] overflow-hidden lg:absolute lg:inset-0 lg:mt-0 lg:h-auto">
            {/* Periwinkle → cobalt glow from the right (a gradient: the design's 330px blur is costly to paint). */}
            <div className="pf-glow-slide absolute inset-0" />
            <div className="absolute top-[-62cqw] left-[6cqw] w-[60cqw] transition-[opacity,translate] duration-[1100ms] ease-(--ease-pf) group-data-[active=false]/card:-translate-y-8 group-data-[active=false]/card:opacity-0 lg:top-[-37.99cqw] lg:left-[54.25cqw] lg:w-[37.3cqw]">
                <PhoneMockup screen={visual.back} label={slide.name} variant="back" sizes="(min-width: 1024px) 38vw, 60vw" />
            </div>
            <div className="absolute top-[16cqw] left-[38cqw] w-[58cqw] transition-[opacity,translate] delay-150 duration-[1100ms] ease-(--ease-pf) group-data-[active=false]/card:translate-x-12 group-data-[active=false]/card:translate-y-10 group-data-[active=false]/card:opacity-0 group-data-[active=false]/card:delay-0 lg:top-[21.02cqw] lg:left-[67.73cqw] lg:w-[35.68cqw]">
                <PhoneMockup screen={visual.front} label={slide.name} sizes="(min-width: 1024px) 36vw, 58vw" />
            </div>
        </div>
    )
}

// The design's own phone renders. Both files are already cut by the card's
// top, right and bottom edges, so they're placed in one box — the card's
// right-hand 556 × 670px (from x = 624) — in % of that box: from `lg` the box
// sits there on the card, below it the same box spans the card's width, so
// the composition (and its crops) stays exactly the design's. Measured from
// the files: back phone body 440px wide = 869 image px, its left edge at
// 640px; front phone body at (799, 248), 2× its file.
const RENDER_BOX = "relative aspect-[556/670] w-full lg:absolute lg:top-0 lg:right-0 lg:aspect-auto lg:h-full lg:w-[47.12cqw]"

function PhoneRenderVisual({ renders }: { renders: PhoneRenders }) {
    return (
        <div aria-hidden className="relative order-last mt-8 lg:absolute lg:inset-0 lg:mt-0">
            <div className="pf-glow-slide absolute inset-0" />
            <div className={RENDER_BOX}>
                <div className="absolute top-0 left-[0.17%] w-[89.28%] transition-[opacity,translate] duration-[1100ms] ease-(--ease-pf) group-data-[active=false]/card:-translate-y-8 group-data-[active=false]/card:opacity-0">
                    <Image src={renders.back.src} alt="" width={renders.back.width} height={renders.back.height} draggable={false} sizes="(min-width: 1024px) 42vw, 90vw" className="h-auto w-full" />
                </div>
                <div className="absolute top-[34.93%] left-[28.99%] w-[70.95%] transition-[opacity,translate] delay-150 duration-[1100ms] ease-(--ease-pf) group-data-[active=false]/card:translate-x-12 group-data-[active=false]/card:translate-y-10 group-data-[active=false]/card:opacity-0 group-data-[active=false]/card:delay-0">
                    <Image src={renders.front.src} alt="" width={renders.front.width} height={renders.front.height} draggable={false} sizes="(min-width: 1024px) 34vw, 71vw" className="h-auto w-full" />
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
            className="group flex size-11 items-center justify-center rounded-full bg-pf-strong sm:size-[54px] text-pf-canvas backdrop-blur-[2px] transition-[background-color,color,scale] duration-300 ease-(--ease-pf) hover:bg-pf-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pf-lilac active:scale-95 disabled:cursor-default disabled:bg-pf-chip disabled:text-pf-chip-dim disabled:hover:bg-pf-chip disabled:active:scale-100"
        >
            {children}
        </button>
    )
}
