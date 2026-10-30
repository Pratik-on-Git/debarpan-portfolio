"use client"

import { useSyncExternalStore } from "react"
import { getGridServerSnapshot, getGridSnapshot, setGrid, subscribeGrid } from "@/lib/gridOverlay"
import { cn } from "@/lib/utils"

// Square with corner handles — the Figma "frame" glyph from the design.
const FrameGlyph = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="size-5" aria-hidden>
        <rect x="5" y="5" width="14" height="14" />
        {[
            [5, 5],
            [19, 5],
            [5, 19],
            [19, 19],
        ].map(([cx, cy]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="2.1" fill="var(--color-pf-stone)" />
        ))}
    </svg>
)

export default function GridToggle({ className }: { className?: string }) {
    const on = useSyncExternalStore(subscribeGrid, getGridSnapshot, getGridServerSnapshot)

    return (
        <button
            type="button"
            onClick={() => setGrid(!on)}
            aria-pressed={on}
            aria-label={on ? "Hide layout grid" : "Show layout grid"}
            className={cn(
                "group flex h-11 items-center rounded-full p-1 pr-1 transition-[background] sm:h-14 sm:pr-6",
                "bg-[linear-gradient(90deg,#f1efea_0%,#9d9b95_100%)]",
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
            <span className="hidden min-w-[4.5rem] pl-5 text-left text-base text-[#1f1f1f] sm:inline">{on ? "Grid On" : "Grid Off"}</span>
        </button>
    )
}
