"use client"

import { useEffect, useRef, type ReactNode } from "react"
import type { ParticleStyle } from "@/lib/content/designer"
import { BEHAVIOURS } from "./behaviours"
import { animateGraphic, parseGraphic } from "./engine"

type ParticleGraphicProps = {
    // A two-tone SVG written by scripts/trace-process-art.mts.
    src: string
    style: ParticleStyle
    // The static picture: what loads first, and what visitors keep if they prefer
    // reduced motion, have no JavaScript or have no WebGL2. It fills the box.
    children: ReactNode
}

// A process tile's artwork, alive. The static picture paints first; near the
// viewport a canvas takes its place, drawing the traced copy of the same picture
// (the same pixels, 2× the tile) in thousands of particles that can move. Fills its
// positioned parent; hovering, focusing or tapping the step lifts the motion.
export default function ParticleGraphic({ src, style, children }: ParticleGraphicProps) {
    const hostRef = useRef<HTMLDivElement>(null)
    const pictureRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const host = hostRef.current
        if (!host || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

        const request = new AbortController()
        let undo: (() => void) | undefined

        const start = async () => {
            const response = await fetch(src, { signal: request.signal })
            if (!response.ok) return
            const graphic = parseGraphic(await response.text())
            if (!graphic) return

            // Sized to cover the box like the picture's object-cover. Centring it by
            // layout has the browser snap this rectangle to device pixels as it does
            // the picture's, so the swap between the two can't shift it.
            const canvas = document.createElement("canvas")
            canvas.className = "invisible relative block h-auto flex-none"
            canvas.style.aspectRatio = `${graphic.width} / ${graphic.height}`
            canvas.style.width = `max(100cqw, calc(100cqh * ${graphic.width} / ${graphic.height}))`
            host.append(canvas)

            const picture = pictureRef.current
            const showPicture = () => {
                canvas.classList.add("invisible")
                if (picture) picture.style.visibility = ""
            }
            const stop = animateGraphic(host, canvas, graphic, BEHAVIOURS[style](graphic), {
                // Swapped only now, because an undrawn canvas would flash.
                onFirstFrame: () => {
                    canvas.classList.remove("invisible")
                    if (picture) picture.style.visibility = "hidden"
                },
                onContextLost: showPicture,
            })
            if (!stop) {
                canvas.remove()
                return
            }
            undo = () => {
                stop()
                canvas.remove()
                showPicture()
            }
        }

        const nearby = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return
            nearby.disconnect()
            // If this fails the picture stays, which is the same artwork without the motion.
            start().catch(() => {})
        }, { rootMargin: "800px" })
        nearby.observe(host)

        return () => {
            nearby.disconnect()
            request.abort()
            undo?.()
        }
    }, [src, style])

    return (
        <div ref={hostRef} aria-hidden className="absolute inset-0 flex items-center justify-center overflow-hidden @container-size">
            <div ref={pictureRef} className="absolute inset-0">
                {children}
            </div>
        </div>
    )
}
