"use client"

import { useSyncExternalStore } from "react"
import { getGridServerSnapshot, getGridSnapshot, setGrid, subscribeGrid } from "@/lib/gridOverlay"
import { cn } from "@/lib/utils"

// Square with corner handles — the "format-square" frame glyph from the design.
const FrameGlyph = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="size-6" aria-hidden>
        <rect x="4" y="4" width="16" height="16" />
        {[
            [2, 2],
            [17, 2],
            [2, 17],
            [17, 17],
        ].map(([x, y]) => (
            <rect key={`${x}-${y}`} x={x} y={y} width="5" height="5" rx="0.6" fill="var(--color-pf-stone)" />
        ))}
    </svg>
)

// "Grid Off / On": a warm dark pill (#161616 → #29251D) with the stone knob.
export default function GridToggle({ className }: { className?: string }) {
    const on = useSyncExternalStore(subscribeGrid, getGridSnapshot, getGridServerSnapshot)

    return (
        <button
            type="button"
            onClick={() => setGrid(!on)}
            aria-pressed={on}
            aria-label={on ? "Hide layout grid" : "Show layout grid"}
            className={cn(
                "group flex h-11 items-center rounded-full bg-[linear-gradient(90deg,#161616_0%,#29251d_100%)] p-1 sm:h-14",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pf-lilac",
                className
            )}
        >
            <span
                className={cn(
                    "flex h-full w-12 items-center justify-center rounded-full bg-pf-stone text-pf-cream transition-transform sm:w-[4.5rem]",
                    "group-hover:scale-[1.03] group-active:scale-95"
                )}
            >
                <FrameGlyph />
            </span>
            <span className="hidden w-[6.7rem] text-center text-base font-medium text-pf-cream sm:inline">{on ? "Grid On" : "Grid Off"}</span>
        </button>
    )
}
