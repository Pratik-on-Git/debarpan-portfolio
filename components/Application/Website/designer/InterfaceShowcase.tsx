"use client"

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import { DESIGNER_CONTENT } from "@/lib/content/designer"
import { cn } from "@/lib/utils"
import PhoneMockup from "./PhoneMockup"

const { showcase } = DESIGNER_CONTENT
const SWIPE_PX = 48

// Section 2: "Helping Businesses, Craft Interfaces. Beautifully." — a
// carousel of interface projects on two phones.
// - No autoplay (moving content the visitor didn't ask for).
// - Ends don't wrap: the previous arrow dims on the first slide, as designed.
// - Buttons, dots, ← / → keys and horizontal swipes all change slides.
// - Controls hide when there's only one slide; the section hides with none.
export default function InterfaceShowcase() {
    const slides = showcase.slides
    const [index, setIndex] = useState(0)
    const pointerStart = useRef<{ x: number; y: number } | null>(null)

    if (!slides.length) return null
    const slide = slides[Math.min(index, slides.length - 1)]
    const many = slides.length > 1
    const go = (next: number) => setIndex(Math.min(slides.length - 1, Math.max(0, next)))

    const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
        if (!many) return
        if (event.key === "ArrowRight") go(index + 1)
        if (event.key === "ArrowLeft") go(index - 1)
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
        if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(event.clientY - start.y) * 1.5) go(index + (dx < 0 ? 1 : -1))
    }

    return (
        <section
            aria-roledescription={many ? "carousel" : undefined}
            aria-label="Interface design work"
            onKeyDown={onKeyDown}
            className="mx-auto mt-6 w-full max-w-[1280px] px-4 sm:mt-[75px] sm:px-[50px]"
        >
            <div className="@container">
                <div
                    className="relative overflow-hidden rounded-[28px] bg-pf-card sm:rounded-[50px] md:min-h-[56.8cqw]"
                    onPointerDown={onPointerDown}
                    onPointerUp={onPointerUp}
                    onPointerCancel={() => (pointerStart.current = null)}
                >
                    {/* Periwinkle glow from the design, as a gradient (a 330px blur filter is costly to paint). */}
                    <div
                        aria-hidden
                        className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_75%_at_88%_62%,rgba(120,138,245,0.38)_0%,rgba(175,191,251,0.22)_45%,transparent_75%)]"
                    />

                    <div className="relative z-10 flex flex-col px-6 pt-10 sm:px-[clamp(24px,4.25cqw,50px)] md:w-[45cqw] md:pt-[8.5cqw]">
                        <h2 className="text-[clamp(2rem,4.38cqw,3.23rem)] leading-[1.15] font-normal tracking-[-0.05em] text-black">
                            {showcase.heading.map((line) => (
                                <span key={line} className="block">
                                    {line}
                                </span>
                            ))}
                        </h2>
                        <p className="mt-6 bg-[linear-gradient(90deg,rgba(102,124,255,0.51)_0%,#44229C_65.29%)] bg-clip-text font-accent text-[clamp(2rem,4.38cqw,3.23rem)] leading-[1.15] tracking-[-0.05em] text-transparent sm:mt-[clamp(20px,4.2cqw,50px)]">
                            {showcase.accent}
                        </p>

                        <div
                            role={many ? "group" : undefined}
                            aria-roledescription={many ? "slide" : undefined}
                            aria-label={many ? `${index + 1} of ${slides.length}: ${slide.name}` : undefined}
                            aria-live="polite"
                            key={slide.id}
                            className="mt-8 animate-in fade-in-0 slide-in-from-bottom-1 duration-300 sm:mt-[clamp(24px,4.4cqw,52px)]"
                        >
                            <h3 className="sr-only">{slide.name}</h3>
                            <p className="max-w-[440px] text-[15px] leading-[1.35] tracking-[-0.015em] text-pf-body sm:text-base">{slide.description}</p>
                        </div>
                    </div>

                    {/* Phones: absolute on md+, a cropped stage below the copy on phones */}
                    <div aria-hidden className="relative mt-8 h-[105cqw] overflow-hidden md:absolute md:inset-0 md:mt-0 md:h-auto">
                        <div key={slide.id} className="absolute inset-0 animate-in fade-in-0 duration-500">
                            <PhoneMockup
                                screen={slide.screens.back}
                                label={slide.name}
                                sizes="(min-width: 768px) 38vw, 60vw"
                                className="absolute top-[-62cqw] left-[8cqw] w-[60cqw] blur-[3px] md:top-[-38cqw] md:left-[54.2cqw] md:w-[37.3cqw]"
                            />
                            <PhoneMockup
                                screen={slide.screens.front}
                                label={slide.name}
                                sizes="(min-width: 768px) 36vw, 58vw"
                                className="absolute top-[14cqw] left-[36cqw] w-[58cqw] md:top-[21cqw] md:left-[67.7cqw] md:w-[35.7cqw]"
                            />
                        </div>
                    </div>

                    {many && (
                        <div className="absolute inset-x-0 bottom-6 z-20 flex justify-center md:bottom-[clamp(20px,5.3cqw,77px)]">
                            <div className="flex items-center gap-[11px]">
                                <CarouselButton label="Previous project" disabled={index === 0} onClick={() => go(index - 1)}>
                                    <ChevronLeftIcon className="size-5" />
                                </CarouselButton>
                                <div className="flex h-[54px] items-center gap-2 rounded-[28px] bg-white/75 px-5 backdrop-blur-[2px]">
                                    {slides.map((item, dot) => (
                                        <button
                                            key={item.id}
                                            type="button"
                                            onClick={() => go(dot)}
                                            aria-label={`Show ${item.name}`}
                                            aria-current={dot === index ? "true" : undefined}
                                            className={cn(
                                                "h-2 rounded-full transition-all duration-300",
                                                dot === index ? "w-[50px] bg-[rgba(41,41,41,0.75)]" : "w-2 bg-[rgba(41,41,41,0.5)] hover:bg-[rgba(41,41,41,0.7)]"
                                            )}
                                        />
                                    ))}
                                </div>
                                <CarouselButton label="Next project" disabled={index === slides.length - 1} onClick={() => go(index + 1)}>
                                    <ChevronRightIcon className="size-5" />
                                </CarouselButton>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </section>
    )
}

function CarouselButton({ label, disabled, onClick, children }: { label: string; disabled: boolean; onClick: () => void; children: React.ReactNode }) {
    return (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            aria-label={label}
            className="flex size-[54px] items-center justify-center rounded-[28px] bg-white/75 text-[rgba(41,41,41,0.75)] backdrop-blur-[2px] transition-opacity hover:bg-white disabled:cursor-default disabled:opacity-50 disabled:hover:bg-white/75"
        >
            {children}
        </button>
    )
}
