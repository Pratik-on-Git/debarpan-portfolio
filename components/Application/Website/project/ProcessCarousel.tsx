"use client"

import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react"
import Image from "next/image"
import type { Feature } from "@/lib/content/projects"
import { cn } from "@/lib/utils"

type ProcessVisual = Extract<Feature["visual"], { kind: "process" }>

// The process carousel (Flexworx's "End-to-End Envisioned"), rebuilt from the
// design and made live: a white step card that bleeds off the card's left
// edge — a site-walk photo down its left, a "Step 0X" pill, an orange title
// and a blurb — with an orange circular control that advances through the
// stages. The number, title, text (and, when the client sends them, the
// photo) swap as you move; the move wraps, so every stage is reachable from
// the one visible button, and ← / → and a swipe work too.
//
// Scale: `--spacing` is one design pixel of the 580px card (100cqw ÷ 580;
// FeatureRow's picture is the @container), so the whole composition — the
// panel running off the left exactly as the Figma does, the photo, the pill,
// the button hanging off the right — shrinks as one piece. `CAP` is Figma's
// leading-trim. Positions below are the design's, panel-local where they sit
// inside the panel.
//
// The grey card, the white panel and the #FF3C00 orange are the client site's
// own materials (like FlexworxHome and the laptop screenshots), so the raw
// hex stays fixed in both themes. The design sets the title in Bricolage
// Grotesque; the portfolio is Geist-only (see CLAUDE.md), so it is rebuilt in
// Geist Medium — the weight and orange carry the look.
const CAP = "[text-box:trim-both_cap_alphabetic]"

export default function ProcessCarousel({ visual }: { visual: ProcessVisual }) {
    const { image, steps } = visual
    const [index, setIndex] = useState(0)
    const count = steps.length
    const pointerX = useRef<number | null>(null)

    if (!count) return null

    const go = (dir: number) => setIndex((i) => (i + dir + count) % count)

    const onKeyDown = (event: KeyboardEvent) => {
        if (event.key === "ArrowRight") {
            event.preventDefault()
            go(1)
        } else if (event.key === "ArrowLeft") {
            event.preventDefault()
            go(-1)
        }
    }

    // A horizontal drag of more than a finger's width flips the step, so the
    // carousel answers to touch the way the design's does.
    const onPointerDown = (event: PointerEvent) => {
        pointerX.current = event.clientX
    }
    const onPointerUp = (event: PointerEvent) => {
        if (pointerX.current === null) return
        const dx = event.clientX - pointerX.current
        pointerX.current = null
        if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1)
    }

    const active = steps[index]
    const stepLabel = `Step ${String(index + 1).padStart(2, "0")}`

    return (
        <div
            style={{ "--spacing": "calc(100cqw / 580)" } as CSSProperties}
            role="group"
            aria-roledescription="carousel"
            aria-label="Flexworx process"
            className="absolute inset-0 overflow-clip bg-[#AEAEAE] font-sans antialiased select-none"
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
        >
            {/* "Frame 1410189512": the white step card, bleeding off the left
                so its rounded left corners sit out of view. */}
            <div className="absolute top-[--spacing(138)] left-[--spacing(-204.16)] h-[--spacing(284.53)] w-[--spacing(704.31)] overflow-clip rounded-[--spacing(16.068)] bg-white">
                {/* The site-walk photo down the panel's left — only the strip
                    that shows past the card's left edge, placed where it sits.
                    `pf-settle` eases it from 108% as the card reveals. */}
                <div className="pf-settle absolute top-0 left-[--spacing(204.16)] h-full w-[--spacing(131.25)]">
                    <Image key={active.id} src={image.src} alt={image.alt} fill sizes="(min-width: 1280px) 132px, (min-width: 768px) 11vw, 23vw" className="object-cover" />
                </div>

                {/* "Frame 1410189237": the orange "Step 0X" pill. */}
                <span className="absolute top-[--spacing(33.47)] left-[--spacing(368.89)] flex items-center rounded-full bg-[#FF3C00] px-[--spacing(16.068)] py-[--spacing(8.034)]">
                    <span className={cn(CAP, "text-[length:--spacing(10.712)] leading-[--spacing(14)] font-normal whitespace-nowrap text-white")}>{stepLabel}</span>
                </span>

                {/* "Frame 1410189513": the title and blurb, swapping with a soft
                    rise as the step changes (keyed on the step). */}
                <div className="absolute top-[--spacing(72.97)] left-[--spacing(368.89)] flex w-[--spacing(301.94)] flex-col items-start gap-[--spacing(24.1)]">
                    <h4
                        key={`${active.id}-title`}
                        className={cn(
                            CAP,
                            "text-[length:--spacing(42.848)] leading-none font-medium tracking-[-0.03em] text-[#FF3C00]",
                            "animate-in fade-in-0 slide-in-from-bottom-1 fill-mode-both duration-500 ease-(--ease-pf)"
                        )}
                    >
                        {active.title}
                    </h4>
                    <p
                        key={`${active.id}-text`}
                        className={cn(CAP, "text-[length:--spacing(10.712)] leading-[--spacing(14)] font-normal text-[rgba(28,28,28,0.75)]", "animate-in fade-in-0 fill-mode-both duration-500")}
                    >
                        {active.text}
                    </p>
                </div>
            </div>

            {/* "Group 1410188753": the orange circular control, hanging off the
                panel's right edge and vertically centred. One visible button
                that advances and wraps — the live region announces the stage,
                and ← / → step it when it has focus. */}
            <button
                type="button"
                aria-label={`Next stage (${stepLabel} of ${String(count).padStart(2, "0")})`}
                onClick={() => go(1)}
                onKeyDown={onKeyDown}
                className="absolute top-[--spacing(263.53)] left-[--spacing(509.53)] grid size-[--spacing(33.47)] place-items-center rounded-full bg-[#FF3C00] text-white transition-[background-color,scale] duration-300 ease-(--ease-pf) hover:bg-[#E63600] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF3C00]"
            >
                <svg aria-hidden viewBox="0 0 16 16" fill="none" className="w-[--spacing(16.07)] overflow-visible">
                    <path d="M2.5 8H13M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            </button>

            <p aria-live="polite" className="sr-only">
                {stepLabel} of {count}: {active.title}
            </p>
        </div>
    )
}
