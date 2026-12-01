"use client"

import { useLayoutEffect, useSyncExternalStore } from "react"
import { getThemeServerSnapshot, getThemeSnapshot, restoreTheme, setTheme, subscribeTheme } from "@/lib/theme"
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

// Light / dark switch, in the slot the layout-grid toggle used to hold: the
// same 56px pill (44px on phones), so the header's three columns keep their
// measurements.
//
// It reads as a switch, not a button: the knob is a capsule that glides from
// one end of the track to the other and back, the same move (and the same
// 500ms expo ease) as the capsule under the experience tabs inside the hero
// device. Icons only: the empty half shows the other mode's glyph, dimmed, as
// the place the knob will go, and the glyph in the knob turns a quarter turn
// as one replaces the other.
//
// Everything visual is chosen in CSS from `html[data-pf-theme]` rather than
// from React state. The theme is settled by the inline script in
// app/layout.tsx before the first paint, so the switch is already in the
// right position in the server-rendered HTML and never flickers through the
// wrong one on hydration. React owns the click and the accessible name only.
const KNOB_GLYPH = "absolute transition-[transform,opacity] duration-500 ease-(--ease-pf)"
const HINT = "pointer-events-none absolute inset-y-1 grid w-12 place-items-center text-pf-cream/45 transition-opacity duration-300 ease-(--ease-pf) sm:w-16"

export default function ThemeToggle({ className }: { className?: string }) {
    const theme = useSyncExternalStore(subscribeTheme, getThemeSnapshot, getThemeServerSnapshot)
    const dark = theme === "dark"

    // Puts the attribute back after React's development remount drops it
    // (see restoreTheme); a no-op in a production build.
    useLayoutEffect(restoreTheme, [])

    return (
        <button
            type="button"
            role="switch"
            onClick={() => setTheme(dark ? "light" : "dark")}
            aria-checked={!dark}
            aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
            className={cn(
                "pf-toggle-surface group relative h-11 w-[6.5rem] rounded-full sm:h-14 sm:w-[8.5rem]",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pf-lilac",
                className
            )}
        >
            <span aria-hidden className={cn(HINT, "right-1 opacity-100 pf-light:opacity-0")}>
                <SunGlyph />
            </span>
            <span aria-hidden className={cn(HINT, "left-1 opacity-0 pf-light:opacity-100")}>
                <MoonGlyph />
            </span>

            {/* The knob: 48px on phones, 64px from sm, gliding the width of
                the track's other half (3rem / 4rem). The track is exactly two
                knobs wide: 4 + 48 + 48 + 4 = 104px, 4 + 64 + 64 + 4 = 136px. */}
            <span
                className={cn(
                    "absolute top-1 bottom-1 left-1 grid w-12 place-items-center overflow-hidden rounded-full bg-pf-stone text-pf-accent-ink sm:w-16",
                    "transition-[translate,background-color] duration-500 ease-(--ease-pf) group-hover:scale-[1.03] group-active:scale-95",
                    "translate-x-0 pf-light:translate-x-12 sm:pf-light:translate-x-16"
                )}
            >
                {/* Both glyphs stay in the DOM; the one for the theme that is
                    off waits a quarter turn away, scaled down. */}
                <span className={cn(KNOB_GLYPH, "pf-light:scale-50 pf-light:rotate-90 pf-light:opacity-0")}>
                    <MoonGlyph />
                </span>
                <span className={cn(KNOB_GLYPH, "scale-50 -rotate-90 opacity-0 pf-light:scale-100 pf-light:rotate-0 pf-light:opacity-100")}>
                    <SunGlyph />
                </span>
            </span>
        </button>
    )
}
