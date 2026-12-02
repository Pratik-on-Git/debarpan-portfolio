"use client"

import { ArrowUpRight } from "lucide-react"
import { useEffect, useRef } from "react"
import { cn } from "@/lib/utils"

type Gsap = typeof import("gsap").gsap
type Point = { clientX: number; clientY: number }

// "Visit Website" over the laptop's screen. Hovering the screen pours a grey
// glass over it from the corner nearest the cursor, like a liquid spreading
// over a surface: the edge is not an arc but a living shoreline — a few slow
// waves travel along it, it reaches further toward the cursor (a liquid
// runs downhill toward where you are), and it calms as it fills the screen.
// A pale wet rim runs just ahead of the grey, which drains the site's colour
// and darkens it. The button then racks in at the centre (scale + blur,
// the page's focus vocabulary) and leans toward the cursor while it moves.
// Leaving draws the liquid back into the corner nearest the exit point.
//
// The shape is a clip-path polygon recomputed every frame of a wipe (in px
// of the screen, kept by a ResizeObserver): a fan of points around the
// corner whose radius is the wipe's progress × the screen's diagonal × the
// wobble. At rest it is `none` (covering) or an empty polygon, so nothing
// runs per frame while the overlay simply sits there.
//
// The grey is two layers with the same shape: a `mix-blend-mode: saturation`
// layer that turns everything under it black-and-white, and a dark tint.
// Not `backdrop-filter`: Chrome clips a backdrop-filtered box to a polygon's
// bounding box, not the polygon, so the shoreline came out as a rectangle.
// The blend needs the site in the same stacking context, so the wrapper
// takes no z-index (it paints after the screen by DOM order, and the notch's
// z-10 stays on top).
//
// Hit testing: a clip-path also clips pointer events, so the listeners live
// on the unclipped (transparent) wrapper, not on the grey.
//
// Keyboard: the link is always in the tab order; focusing it plays the same
// pour from the top-left. Touch: a tap opens the overlay (and is not taken
// as a click on the still-hidden button); the next tap on the button visits
// the site, a tap anywhere else closes it. Reduced motion: a plain fade.
//
// GSAP is loaded on demand after mount, as FocusController does; until it
// arrives (or if it fails), hover/focus simply shows the open state.

// Points on the shoreline: enough for a smooth curve at 1180px.
const POINTS = 56
// The fan overshoots the quarter turn a little so the edges along the
// screen's sides never show a gap when the wave dips there.
const FAN_MARGIN = 0.2
// The radius at full progress, in diagonals: past the far corner even at a
// wave's trough.
const REACH = 1.14

const EMPTY = "polygon(0 0, 0 0, 0 0)"

export default function LaptopVisit({ href, name }: { href: string; name: string }) {
    const rootRef = useRef<HTMLDivElement>(null)
    const rimRef = useRef<HTMLSpanElement>(null)
    const veilRef = useRef<HTMLSpanElement>(null)
    const tintRef = useRef<HTMLSpanElement>(null)
    const ctaRef = useRef<HTMLDivElement>(null)
    const linkRef = useRef<HTMLAnchorElement>(null)
    const host = new URL(href).host

    useEffect(() => {
        const root = rootRef.current
        const rim = rimRef.current
        const veil = veilRef.current
        const tint = tintRef.current
        const cta = ctaRef.current
        const link = linkRef.current
        if (!root || !rim || !veil || !tint || !cta || !link) return

        let gsap: Gsap | null = null
        let cancelled = false
        let open = false
        // Whether the overlay was already open when the current touch began,
        // so the tap that opens it is not also a click on the hidden button.
        let openAtDown = false
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)")

        // Progress of the rim and the grey (0 = dry, 1 = covering), the
        // corner they pour from (0 or 1 on each axis) and the cursor, in px
        // of the screen, that the liquid reaches toward.
        const state = { rim: 0, veil: 0, corner: { x: 0, y: 0 }, pointer: { x: 0, y: 0 } }
        let width = root.clientWidth
        let height = root.clientHeight
        let pullX: ((value: number) => void) | null = null
        let pullY: ((value: number) => void) | null = null
        // The running wipe, so a quick enter/leave can take over from it.
        let wipe: { kill: () => void } | null = null
        // Chrome stops `overflow: clip` from clipping (the label roll) under
        // an ancestor that still wears a filter, even blur(0), so the filter
        // is cleared once the button has settled.
        const settled = () => gsap?.set(cta, { clearProps: "filter" })

        // The shoreline at progress `p`, at time `t` (seconds). `seed` gives
        // the rim and the grey slightly different waves, so the rim reads as
        // a wet edge rather than an outline.
        const shape = (p: number, t: number, seed: number) => {
            if (p <= 0.001) return EMPTY
            if (p >= 0.999) return "none"
            const { x: cornerX, y: cornerY } = state.corner
            const originX = cornerX * width
            const originY = cornerY * height
            const dirX = cornerX ? -1 : 1
            const dirY = cornerY ? -1 : 1
            const radius = p * Math.hypot(width, height) * REACH
            // Calm at both ends: no wave on the first drop or the full pour.
            const restless = Math.sin(Math.PI * Math.min(1, p * 1.15))
            // The cursor's direction from the corner, in the fan's own angle.
            const towardX = (state.pointer.x - originX) * dirX
            const towardY = (state.pointer.y - originY) * dirY
            const toward = Math.atan2(Math.max(0, towardY), Math.max(0, towardX))

            const points = [`${originX - dirX * 4}px ${originY - dirY * 4}px`]
            for (let i = 0; i <= POINTS; i++) {
                const angle = -FAN_MARGIN + (i / POINTS) * (Math.PI / 2 + FAN_MARGIN * 2)
                const wave =
                    0.055 * Math.sin(3 * angle + t * 1.6 + seed) +
                    0.03 * Math.sin(7 * angle - t * 2.3 + seed * 2) +
                    0.015 * Math.sin(13 * angle + t * 3.7 + seed * 3)
                const lean = 0.16 * Math.max(0, Math.cos(angle - toward)) ** 3
                const r = radius * (1 + restless * (wave + lean))
                points.push(`${(originX + dirX * r * Math.cos(angle)).toFixed(1)}px ${(originY + dirY * r * Math.sin(angle)).toFixed(1)}px`)
            }
            return `polygon(${points.join(",")})`
        }

        const paint = () => {
            const t = performance.now() / 1000
            rim.style.clipPath = shape(state.rim, t, 0.9)
            veil.style.clipPath = tint.style.clipPath = shape(state.veil, t, 0)
        }

        // Without GSAP (still loading, or it failed): no pour, just the end
        // state, so the button is never out of reach.
        const snap = (on: boolean) => {
            state.rim = state.veil = on ? 1 : 0
            paint()
            cta.style.opacity = on ? "1" : "0"
        }

        // Where a pointer is on the screen, and the corner nearest it.
        const locate = (event?: Point) => {
            if (!event) return { pointer: { x: width / 2, y: height / 2 }, corner: { x: 0, y: 0 } }
            const box = root.getBoundingClientRect()
            const x = event.clientX - box.left
            const y = event.clientY - box.top
            return { pointer: { x, y }, corner: { x: x < box.width / 2 ? 0 : 1, y: y < box.height / 2 ? 0 : 1 } }
        }

        const show = (event?: Point) => {
            if (open) return
            open = true
            root.dataset.open = ""
            if (!gsap) return snap(true)
            gsap.killTweensOf([cta, rim, veil, tint])
            wipe?.kill()
            const at = locate(event)
            state.pointer = at.pointer
            // Pour from the entry corner only once the last pour has fully
            // drained; a quick re-entry spreads again from where it is.
            if (state.veil <= 0.001 && state.rim <= 0.001) state.corner = at.corner

            if (reduce.matches) {
                state.rim = state.veil = 1
                paint()
                wipe = gsap.fromTo([rim, veil, tint], { opacity: 0 }, { opacity: 1, duration: 0.25 })
                gsap.fromTo(cta, { opacity: 0 }, { opacity: 1, scale: 1, filter: "blur(0px)", duration: 0.25, onComplete: settled })
                return
            }
            gsap.set([rim, veil, tint], { opacity: 1 })
            // Liquid: a quick first spill, then a long slow creep to the
            // far corner, the grey a breath behind its wet rim.
            wipe = gsap
                .timeline({ onUpdate: paint, onComplete: paint })
                .to(state, { rim: 1, duration: 1.35, ease: "power3.out" }, 0)
                .to(state, { veil: 1, duration: 1.6, ease: "power3.out" }, 0.1)
            gsap.fromTo(
                cta,
                { opacity: 0, scale: 0.72, filter: "blur(14px)" },
                { opacity: 1, scale: 1, filter: "blur(0px)", duration: 0.9, ease: "expo.out", delay: 0.3, onComplete: settled }
            )
        }

        const hide = (event?: Point) => {
            if (!open) return
            open = false
            delete root.dataset.open
            if (!gsap) return snap(false)
            gsap.killTweensOf([cta, rim, veil, tint])
            wipe?.kill()
            const at = locate(event)
            state.pointer = at.pointer
            // Still covering at this point, so moving the corner is invisible.
            if (state.veil >= 0.999) state.corner = at.corner
            pullX?.(0)
            pullY?.(0)

            if (reduce.matches) {
                wipe = gsap.to([rim, veil, tint], {
                    opacity: 0,
                    duration: 0.25,
                    onComplete: () => {
                        state.rim = state.veil = 0
                        paint()
                    },
                })
                gsap.to(cta, { opacity: 0, duration: 0.25 })
                return
            }
            gsap.to(cta, { opacity: 0, scale: 0.86, filter: "blur(8px)", duration: 0.35, ease: "power2.in" })
            // Drawn back: the grey first, the rim trailing it into the corner.
            wipe = gsap
                .timeline({ onUpdate: paint, onComplete: paint })
                .to(state, { veil: 0, duration: 0.95, ease: "power3.inOut" }, 0.05)
                .to(state, { rim: 0, duration: 0.95, ease: "power3.inOut" }, 0.14)
        }

        const onEnter = (event: PointerEvent) => {
            if (event.pointerType !== "touch") show(event)
        }
        const onLeave = (event: PointerEvent) => {
            if (event.pointerType !== "touch") hide(event)
        }
        const onMove = (event: PointerEvent) => {
            if (!open || event.pointerType === "touch") return
            const box = root.getBoundingClientRect()
            const x = event.clientX - box.left
            const y = event.clientY - box.top
            // The spreading edge keeps reaching for the cursor.
            state.pointer = { x, y }
            // The button leans a little toward the cursor (magnetic),
            // measured from the screen's centre.
            pullX?.((x - box.width / 2) * 0.12)
            pullY?.((y - box.height / 2) * 0.12)
        }
        const onDown = (event: PointerEvent) => {
            openAtDown = open
            if (event.pointerType === "touch" && !open) show(event)
        }
        const onClick = (event: MouseEvent) => {
            if (!openAtDown && event.detail > 0) event.preventDefault()
        }
        const onOutside = (event: PointerEvent) => {
            if (open && event.pointerType === "touch" && !root.contains(event.target as Node)) hide()
        }
        const onFocus = () => {
            if (link.matches(":focus-visible")) show()
        }
        const onBlur = () => {
            if (!root.matches(":hover")) hide()
        }

        const resize = new ResizeObserver(() => {
            width = root.clientWidth
            height = root.clientHeight
            paint()
        })
        resize.observe(root)
        root.addEventListener("pointerenter", onEnter)
        root.addEventListener("pointerleave", onLeave)
        root.addEventListener("pointermove", onMove)
        root.addEventListener("pointerdown", onDown)
        link.addEventListener("click", onClick)
        link.addEventListener("focus", onFocus)
        link.addEventListener("blur", onBlur)
        document.addEventListener("pointerdown", onOutside)

        import("gsap")
            .then(({ gsap: loaded }) => {
                if (cancelled) return
                gsap = loaded
                gsap.set(cta, open ? { opacity: 1 } : { opacity: 0, scale: 0.72, filter: "blur(14px)" })
                pullX = gsap.quickTo(link, "x", { duration: 0.6, ease: "power3.out" })
                pullY = gsap.quickTo(link, "y", { duration: 0.6, ease: "power3.out" })
            })
            .catch(() => {})

        return () => {
            cancelled = true
            resize.disconnect()
            root.removeEventListener("pointerenter", onEnter)
            root.removeEventListener("pointerleave", onLeave)
            root.removeEventListener("pointermove", onMove)
            root.removeEventListener("pointerdown", onDown)
            link.removeEventListener("click", onClick)
            link.removeEventListener("focus", onFocus)
            link.removeEventListener("blur", onBlur)
            document.removeEventListener("pointerdown", onOutside)
            wipe?.kill()
            gsap?.killTweensOf([cta, link, rim, veil, tint])
        }
    }, [])

    return (
        <div ref={rootRef} className="absolute inset-0">
            {/* The wet rim that runs just ahead of the grey. */}
            <span ref={rimRef} aria-hidden style={{ clipPath: EMPTY }} className="pointer-events-none absolute inset-0 bg-white/14" />
            {/* The grey: drains the site's colour, then darkens it, so the
                button is the only thing that stands out. */}
            <span ref={veilRef} aria-hidden style={{ clipPath: EMPTY }} className="pointer-events-none absolute inset-0 bg-[#808080] mix-blend-saturation" />
            <span ref={tintRef} aria-hidden style={{ clipPath: EMPTY }} className="pointer-events-none absolute inset-0 bg-[rgba(28,28,30,0.6)]" />
            <div ref={ctaRef} className="absolute inset-0 flex flex-col items-center justify-center gap-[1.2cqw] opacity-0">
                <a
                    ref={linkRef}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Visit the ${name} website (opens in a new tab)`}
                    className={cn(
                        "group/btn inline-flex items-center gap-[0.8cqw] rounded-full bg-pf-blue px-[3.4cqw] py-[1.5cqw] text-[max(13px,1.5cqw)] font-medium whitespace-nowrap text-pf-accent-ink shadow-[0_1.5cqw_4cqw_rgba(0,0,0,0.45)] transition-[background-color,scale] duration-300 ease-(--ease-pf) hover:bg-[#3330f2] active:scale-[0.98]",
                        "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pf-accent-ink"
                    )}
                >
                    <span className="pf-label" data-text="Visit Website">
                        <span>Visit Website</span>
                    </span>
                    <span aria-hidden className="relative size-[1.1em] overflow-hidden">
                        {/* The arrow leaves top-right and a copy comes in from bottom-left. */}
                        <ArrowUpRight className="absolute inset-0 size-full transition-transform duration-500 ease-(--ease-pf) group-hover/btn:translate-x-full group-hover/btn:-translate-y-full" />
                        <ArrowUpRight className="absolute inset-0 size-full -translate-x-full translate-y-full transition-transform duration-500 ease-(--ease-pf) group-hover/btn:translate-x-0 group-hover/btn:translate-y-0" />
                    </span>
                </a>
                <span aria-hidden className="font-mono text-[max(11px,1cqw)] tracking-wide text-pf-accent-ink/70">
                    {host}
                </span>
            </div>
        </div>
    )
}
