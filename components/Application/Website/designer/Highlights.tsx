"use client"

import { useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import { ChevronLink, ProjectButton } from "@/components/Application/Website/portfolio/Pill"
import { CARD, PAGE_FRAME } from "@/components/Application/Website/portfolio/Section"
import { DESIGNER_CONTENT, type HighlightSlide } from "@/lib/content/designer"
import { cn } from "@/lib/utils"
import Artwork from "./Artwork"
import PhoneMockup from "./PhoneMockup"

const { highlights } = DESIGNER_CONTENT
const SWIPE_PX = 48

// Section 2: "Get the highlights." — Apple-style gallery of 1180px cards in a
// row (20px apart). The next card peeks in from the right edge; the pager
// (‹ · dots · ›) sits below.
// - No autoplay (moving content the visitor didn't ask for).
// - Ends don't wrap: the arrow at an end dims, as designed.
// - Buttons, dots, ← / → keys and horizontal swipes all change slides.
// - Off-screen cards are inert (not focusable, hidden from assistive tech).
// - Controls hide when there's only one slide; the section hides with none.
export default function Highlights() {
    const slides = highlights.slides
    const [index, setIndex] = useState(0)
    const pointerStart = useRef<{ x: number; y: number } | null>(null)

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
        <section aria-labelledby="highlights-title" className="overflow-x-clip pt-24 sm:pt-32 lg:pt-[140px]">
            <div className={PAGE_FRAME}>
                <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
                    <h2 id="highlights-title" className="text-[clamp(2.25rem,4.06vw,3.25rem)] leading-[1.08] font-normal tracking-[-0.03em] text-pf-ink">
                        {highlights.title}
                    </h2>
                    <ChevronLink href="#work">{highlights.seeAll}</ChevronLink>
                </div>

                <div
                    aria-roledescription={many ? "carousel" : undefined}
                    aria-label="Highlighted projects"
                    onKeyDown={onKeyDown}
                    className="@container mt-8 sm:mt-12"
                >
                    <div
                        className="flex gap-5 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] touch-pan-y"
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
                    <div className="mt-8 flex justify-center sm:mt-12">
                        <div className="flex items-center gap-[11px]">
                            <PagerButton label="Previous project" disabled={current === 0} onClick={() => go(current - 1)}>
                                <ChevronLeftIcon className="size-5" strokeWidth={2.5} />
                            </PagerButton>
                            <div className="flex h-[54px] items-center gap-2 rounded-[28px] bg-[rgba(38,38,38,0.5)] px-5 backdrop-blur-[2px]">
                                {slides.map((slide, dot) => (
                                    <button
                                        key={slide.id}
                                        type="button"
                                        onClick={() => go(dot)}
                                        aria-label={`Show ${slide.name}`}
                                        aria-current={dot === current ? "true" : undefined}
                                        className={cn(
                                            "h-2 rounded-full transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pf-lilac",
                                            dot === current ? "w-[50px] bg-[#d6d6d6]" : "w-2 bg-[#4d4d4d] hover:bg-[#7a7a7a]"
                                        )}
                                    />
                                ))}
                            </div>
                            <PagerButton label="Next project" disabled={current === slides.length - 1} onClick={() => go(current + 1)}>
                                <ChevronRightIcon className="size-5" strokeWidth={2.5} />
                            </PagerButton>
                        </div>
                    </div>
                )}
            </div>
        </section>
    )
}

// One 1180 × 670 card. Positions are the design's, in cqw of the card
// (px ÷ 11.8); phones stack the copy above a cropped visual.
function HighlightCard({ slide, active, position, many }: { slide: HighlightSlide; active: boolean; position: string; many: boolean }) {
    return (
        <div
            role={many ? "group" : undefined}
            aria-roledescription={many ? "slide" : undefined}
            aria-label={many ? `${position}: ${slide.name}` : undefined}
            inert={!active || undefined}
            className={cn(
                CARD,
                "relative isolate flex w-full shrink-0 flex-col overflow-hidden transition-opacity duration-700 md:block md:aspect-1180/670",
                active ? "opacity-100" : "opacity-40"
            )}
        >
            {/* Periwinkle → cobalt glow from the right (a gradient: the design's 330px blur is costly to paint). */}
            <div
                aria-hidden
                className="absolute inset-0 -z-10 bg-[radial-gradient(60%_95%_at_100%_75%,rgba(70,96,230,0.5)_0%,rgba(55,70,170,0.22)_45%,transparent_78%)]"
            />

            <div className="relative z-10 px-6 pt-10 md:absolute md:top-[8.5cqw] md:left-[4.27cqw] md:w-[43cqw] md:p-0">
                <h3 className="text-[clamp(2rem,4.4cqw,3.25rem)] leading-[1.15] font-normal tracking-[-0.03em] text-white">
                    {highlights.heading.map((line) => (
                        <span key={line} className="block">
                            {line}
                        </span>
                    ))}
                </h3>
                <p className="mt-6 pb-[0.1em] font-accent text-[clamp(2rem,4.4cqw,3.25rem)] leading-[1.15] tracking-[-0.03em] pf-text-gradient md:mt-[4.24cqw]">
                    {highlights.accent}
                </p>
                <div aria-live={active ? "polite" : undefined} className="mt-6 md:mt-[4.24cqw]">
                    <h4 className="sr-only">{slide.name}</h4>
                    <p className="max-w-[440px] text-base leading-[1.3] tracking-[-0.015em] text-pf-subtle md:max-w-[37.3cqw] md:text-[clamp(0.95rem,1.7cqw,1.25rem)]">
                        {slide.description}
                    </p>
                </div>
            </div>

            <ProjectButton
                href={slide.href}
                label={highlights.cta}
                className="relative z-10 mx-6 mt-8 self-start md:absolute md:top-[47.8cqw] md:left-[4.24cqw] md:m-0"
            />

            <CardVisual slide={slide} />
        </div>
    )
}

function CardVisual({ slide }: { slide: HighlightSlide }) {
    const { visual } = slide
    if (visual.kind === "art") {
        return (
            <div aria-hidden className="relative mt-8 aspect-square md:absolute md:inset-y-0 md:right-0 md:mt-0 md:aspect-auto md:w-[50%]">
                <Artwork art={visual.art} id={`highlight-${slide.id}`} sizes="(min-width: 768px) 50vw, 100vw" className="absolute inset-0 h-full w-full" />
                {/* Blend the artwork into the card: from the left on desktop, from the top on phones. */}
                <div className="absolute inset-0 bg-[linear-gradient(180deg,var(--color-pf-card)_0%,transparent_45%)] md:bg-[linear-gradient(90deg,var(--color-pf-card)_0%,transparent_55%)]" />
            </div>
        )
    }
    return (
        <div aria-hidden className="relative mt-8 h-[110cqw] overflow-hidden md:absolute md:inset-0 md:mt-0 md:h-auto">
            <PhoneMockup
                screen={visual.back}
                label={slide.name}
                variant="back"
                sizes="(min-width: 768px) 38vw, 60vw"
                className="absolute top-[-62cqw] left-[6cqw] w-[60cqw] md:top-[-37.99cqw] md:left-[54.25cqw] md:w-[37.3cqw]"
            />
            <PhoneMockup
                screen={visual.front}
                label={slide.name}
                sizes="(min-width: 768px) 36vw, 58vw"
                className="absolute top-[16cqw] left-[38cqw] w-[58cqw] md:top-[21.02cqw] md:left-[67.73cqw] md:w-[35.68cqw]"
            />
        </div>
    )
}

function PagerButton({ label, disabled, onClick, children }: { label: string; disabled: boolean; onClick: () => void; children: ReactNode }) {
    return (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            aria-label={label}
            className="flex size-[54px] items-center justify-center rounded-[28px] bg-[rgba(38,38,38,0.5)] text-[#d6d6d6] backdrop-blur-[2px] transition-colors hover:bg-[rgba(60,60,60,0.6)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pf-lilac disabled:cursor-default disabled:text-[#4d4d4d] disabled:hover:bg-[rgba(38,38,38,0.5)]"
        >
            {children}
        </button>
    )
}
