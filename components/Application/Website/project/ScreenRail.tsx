"use client"

import { useRef, useState, type PointerEvent } from "react"
import Image from "next/image"
import PhoneMockup from "@/components/Application/Website/designer/PhoneMockup"
import type { KeyScreen } from "@/lib/content/projects"
import { revealDelay } from "@/lib/motion"
import { cn } from "@/lib/utils"

// px of pointer travel before a press counts as a drag.
const DRAG_THRESHOLD = 4

// The design's horizontal strip of key screens: 280px phones 24px apart,
// each captioned underneath, running off the right edge so the next one
// peeks in. Bleeds to the viewport edge while its first phone lines up with
// the 1180px frame (padding = the frame's gutter).
//
// Scrolling: native (trackpad, shift+wheel, touch swipe), soft snap to each
// phone, a focusable region so ←/→ work from the keyboard, and click-drag
// with a mouse (snap pauses while dragging so it doesn't fight the hand).
//
// Motion: phones fade up one after another as the rail enters; hovering a
// phone lifts it 6px.
export default function ScreenRail({ items, projectName }: { items: KeyScreen[]; projectName: string }) {
    const railRef = useRef<HTMLDivElement>(null)
    const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null)
    const [dragging, setDragging] = useState(false)

    const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
        if (event.pointerType !== "mouse" || event.button !== 0 || !railRef.current) return
        drag.current = { x: event.clientX, left: railRef.current.scrollLeft, moved: false }
    }
    const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
        const state = drag.current
        const rail = railRef.current
        if (!state || !rail) return
        const dx = event.clientX - state.x
        if (!state.moved && Math.abs(dx) < DRAG_THRESHOLD) return
        if (!state.moved) {
            state.moved = true
            setDragging(true)
            rail.setPointerCapture(event.pointerId)
        }
        rail.scrollLeft = state.left - dx
    }
    const endDrag = (event: PointerEvent<HTMLDivElement>) => {
        if (drag.current?.moved) railRef.current?.releasePointerCapture(event.pointerId)
        drag.current = null
        setDragging(false)
    }

    return (
        <div
            ref={railRef}
            role="region"
            aria-label={`${projectName} key screens`}
            tabIndex={0}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            className={cn(
                // Setting overflow-x makes the browser clip the y axis too, so the 6px hover lift
                // used to slice the top of the phone off. pt-2 gives the lift room inside the box
                // and -mt-2 hands the space back, so nothing around the rail moves.
                "-mt-2 flex gap-4 overflow-x-auto overscroll-x-contain px-4 pt-2 pb-2 [scrollbar-width:none] sm:gap-6 [&::-webkit-scrollbar]:hidden",
                "sm:px-[max(50px,calc((100%-1180px)/2))] sm:scroll-px-[max(50px,calc((100%-1180px)/2))]",
                "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-pf-lilac",
                dragging ? "cursor-grabbing snap-none select-none" : "cursor-grab snap-x snap-proximity"
            )}
        >
            {items.map((item, index) => (
                <figure key={item.title} data-reveal="up" style={revealDelay(Math.min(index, 5) * 80)} className="w-[220px] shrink-0 snap-start sm:w-[280px]">
                    <div className="group">
                        <div className="aspect-[280.5/586] transition-[translate] duration-500 ease-(--ease-pf) group-hover:-translate-y-1.5">
                            {item.image ? (
                                <Image
                                    src={item.image.src}
                                    alt={item.image.alt}
                                    width={item.image.width}
                                    height={item.image.height}
                                    sizes="(min-width: 640px) 280px, 220px"
                                    draggable={false}
                                    className="h-full w-full object-contain"
                                />
                            ) : (
                                <PhoneMockup
                                    screen={null}
                                    label={projectName}
                                    variant={index % 2 ? "back" : "front"}
                                    sizes="280px"
                                    className="mx-auto h-[calc(100%-12px)] w-auto"
                                />
                            )}
                        </div>
                        <figcaption className="mt-[18px] text-center text-base leading-[1.08] font-medium tracking-[-0.03em] text-pf-ink">
                            {item.title}
                        </figcaption>
                    </div>
                </figure>
            ))}
        </div>
    )
}
