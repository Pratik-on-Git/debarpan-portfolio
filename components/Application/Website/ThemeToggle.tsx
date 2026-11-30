"use client"

import { useSyncExternalStore } from "react"
import { getThemeServerSnapshot, getThemeSnapshot, setTheme, subscribeTheme } from "@/lib/theme"
import { cn } from "@/lib/utils"

// Sun and moon, drawn to the same 24px box as the frame glyph they replace,
// so the knob keeps the design's proportions.
const SunGlyph = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" className="size-6" aria-hidden>
        <circle cx="12" cy="12" r="4.4" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
            <line
                key={angle}
                x1={12 + 7.4 * Math.cos((angle * Math.PI) / 180)}
                y1={12 + 7.4 * Math.sin((angle * Math.PI) / 180)}
                x2={12 + 9.6 * Math.cos((angle * Math.PI) / 180)}
                y2={12 + 9.6 * Math.sin((angle * Math.PI) / 180)}
            />
        ))}
    </svg>
)

const MoonGlyph = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" className="size-6" aria-hidden>
        <path d="M20 14.2A8.4 8.4 0 0 1 9.8 4a8.4 8.4 0 1 0 10.2 10.2Z" />
    </svg>
)

// "Light / Dark": the design's toggle pill, in the slot the layout-grid
// switch used to hold — same 56px height, same knob, same label width, so
// the header's three columns keep their measurements.
//
// The glyph and the label are chosen in CSS from `html[data-pf-theme]`, not
// from React state. The theme is settled by the inline script in
// app/layout.tsx before the first paint, so the button is already right on
// the server-rendered HTML and never flickers through the wrong label on
// hydration. React only owns the click and the accessible name.
export default function ThemeToggle({ className }: { className?: string }) {
    const theme = useSyncExternalStore(subscribeTheme, getThemeSnapshot, getThemeServerSnapshot)
    const dark = theme === "dark"

    return (
        <button
            type="button"
            onClick={() => setTheme(dark ? "light" : "dark")}
            aria-pressed={!dark}
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            className={cn(
                "pf-toggle-surface group flex h-11 items-center rounded-full p-1 sm:h-14",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pf-lilac",
                className
            )}
        >
            <span
                className={cn(
                    "relative flex h-full w-12 items-center justify-center overflow-hidden rounded-full bg-pf-stone text-pf-accent-ink sm:w-[4.5rem]",
                    "transition-transform duration-300 ease-(--ease-pf) group-hover:scale-[1.03] group-active:scale-95"
                )}
            >
                {/* Both glyphs are always in the DOM; the one for the current
                    theme is the one on screen, the other waits a quarter turn
                    away, so the knob rotates between them. */}
                <span className="absolute transition-[transform,opacity] duration-500 ease-(--ease-pf) pf-light:scale-50 pf-light:rotate-90 pf-light:opacity-0">
                    <MoonGlyph />
                </span>
                <span className="absolute scale-50 -rotate-90 opacity-0 transition-[transform,opacity] duration-500 ease-(--ease-pf) pf-light:scale-100 pf-light:rotate-0 pf-light:opacity-100">
                    <SunGlyph />
                </span>
            </span>
            <span className="hidden w-[6.7rem] text-center text-base font-medium text-pf-cream sm:inline">
                <span className="pf-light:hidden">Dark</span>
                <span className="hidden pf-light:inline">Light</span>
            </span>
        </button>
    )
}
