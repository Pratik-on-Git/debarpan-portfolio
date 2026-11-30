import type { CSSProperties } from "react"

// Helpers for the portfolio's motion vocabulary (see "Portfolio motion" in
// app/globals.css). Kept tiny and framework-free: the animations themselves
// are CSS, driven by `data-reveal` / `data-intro` attributes.

// Stagger step between siblings that reveal together (cards, stats, columns).
export const STAGGER_MS = 90

// `style` for an element that should start its reveal/intro `ms` later.
export const revealDelay = (ms: number): CSSProperties => ({ ["--reveal-delay" as string]: `${ms}ms` })

// `style` for line `index` inside a "lines" reveal (each line waits a beat).
export const lineIndex = (index: number): CSSProperties => ({ ["--line" as string]: index })

// `style` for a `.pf-focus-step` child inside a "focus" reveal/intro: the
// beat at which this element clears, counted in steps after the frame.
export const focusStep = (index: number): CSSProperties => ({ ["--focus-step" as string]: index })
