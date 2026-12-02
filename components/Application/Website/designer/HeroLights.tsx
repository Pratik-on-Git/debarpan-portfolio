"use client"

import { useEffect, useRef } from "react"

// The hero card's lighting: the design's two corner glows (teal top right,
// indigo bottom left) as live light sources rather than flat gradients.
//
// Layers, back to front (all CSS in app/globals.css, "Hero lights"):
//   indigo source · headline band · teal source · cursor light · grain
// Each source is a glow plus a fan of soft rays from its corner. On first
// paint the sources ignite out of their corners one after the other; then
// the glow breathes and the rays sway and shimmer on long, unsynchronised
// loops, so the light never visibly repeats. With a fine pointer over the
// card both sources lean toward it (each at its own depth) and a faint light
// follows the cursor.
//
// The headline band dissolves into the canvas instead of stopping: a hard
// edge there read as a line across the card in both themes.
//
// Everything moves by transform and opacity only. This component writes CSS
// variables on its own element (never React state), and only while the
// pointer is moving: a lerp runs on rAF until it settles, then stops. The
// ambient loops pause whenever the hero is off screen. With reduced motion
// the lights are simply there, still; without JS the ignite and ambient
// loops still play (they're CSS) and only the pointer lean is missing.
const EASE = 0.075

export default function HeroLights() {
    const ref = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const el = ref.current
        const card = el?.parentElement
        if (!el || !card) return

        // Off screen, the loops would keep compositing for nothing.
        const io = new IntersectionObserver(([entry]) => {
            el.toggleAttribute("data-paused", !entry.isIntersecting)
        })
        io.observe(card)

        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)")
        const fine = window.matchMedia("(hover: hover) and (pointer: fine)")
        if (reduce.matches || !fine.matches) return () => io.disconnect()

        // Target and current pointer position, -1…1 from the card's centre.
        const target = { x: 0, y: 0 }
        const now = { x: 0, y: 0 }
        let frame = 0

        const tick = () => {
            now.x += (target.x - now.x) * EASE
            now.y += (target.y - now.y) * EASE
            el.style.setProperty("--hx", now.x.toFixed(4))
            el.style.setProperty("--hy", now.y.toFixed(4))
            const settled = Math.abs(target.x - now.x) < 0.001 && Math.abs(target.y - now.y) < 0.001
            frame = settled ? 0 : requestAnimationFrame(tick)
        }
        const run = () => {
            if (!frame) frame = requestAnimationFrame(tick)
        }

        const onMove = (event: PointerEvent) => {
            if (event.pointerType !== "mouse") return
            const box = card.getBoundingClientRect()
            const px = event.clientX - box.left
            const py = event.clientY - box.top
            // The cursor light follows exactly; only the sources' lean is eased.
            el.style.setProperty("--cx", `${px}px`)
            el.style.setProperty("--cy", `${py}px`)
            el.setAttribute("data-pointer", "")
            target.x = Math.max(-1, Math.min(1, (px / box.width) * 2 - 1))
            target.y = Math.max(-1, Math.min(1, (py / box.height) * 2 - 1))
            run()
        }
        const onLeave = () => {
            el.removeAttribute("data-pointer")
            target.x = 0
            target.y = 0
            run()
        }

        card.addEventListener("pointermove", onMove, { passive: true })
        card.addEventListener("pointerleave", onLeave)
        return () => {
            io.disconnect()
            cancelAnimationFrame(frame)
            card.removeEventListener("pointermove", onMove)
            card.removeEventListener("pointerleave", onLeave)
        }
    }, [])

    return (
        <div ref={ref} aria-hidden className="pf-hero-lights">
            <div className="pf-hero-source pf-hero-source--indigo">
                <div className="pf-hero-glow pf-glow-indigo" />
                <div className="pf-hero-rays" />
            </div>
            <div className="pf-hero-band" />
            <div className="pf-hero-source pf-hero-source--teal">
                <div className="pf-hero-glow pf-glow-teal" />
                <div className="pf-hero-rays" />
            </div>
            <div className="pf-hero-cursor" />
            <div className="pf-grain" />
        </div>
    )
}
