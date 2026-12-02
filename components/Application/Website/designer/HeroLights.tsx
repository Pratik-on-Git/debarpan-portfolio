"use client"

import { useEffect, useRef } from "react"

// The hero card's lighting: the design's two corner glows (teal top right,
// indigo bottom left) as living light rather than flat gradients.
//
// Layers, back to front (CSS in app/globals.css, "Hero lights"):
//   indigo source · headline band · teal source · dust · cursor light · grain
// Each source is the design's glow plus an aurora: two soft colour fields
// that orbit slowly inside it, so the light keeps changing shape and hue
// without ever moving out of its corner. On first paint the sources ignite
// out of their corners one after the other.
//
// Dust: a canvas of fine motes drifting through the light, the way dust
// shows in a sunbeam. A mote is only visible where a glow falls (its alpha
// follows that glow's falloff), twinkles, fades in and out over its life,
// and is nudged aside by the cursor. A few larger, softer motes sit "closer"
// and shift further with the pointer, which gives the glow depth.
//
// With a fine pointer over the card the aurora fields lean toward it (each at
// its own depth), the nearer one brightens, and a faint light follows the
// cursor. CSS variables and the canvas are written directly, never React
// state. The loop runs only while the hero is on screen; with reduced
// motion there is no dust and no lean, and the CSS loops stand still.
const EASE = 0.075
const PUSH_RADIUS = 140

type Mote = {
    source: 0 | 1 // 0 teal (top right), 1 indigo (bottom left)
    x: number
    y: number
    vx: number
    vy: number
    // Displacement from the cursor, which springs back.
    ox: number
    oy: number
    size: number
    depth: number // 0 far … 1 near (bokeh)
    phase: number
    twinkle: number
    age: number
    life: number
}

// The glows' ellipses, as fractions of the card (keep in step with
// --pf-glow-teal / --pf-glow-indigo).
const SOURCES = [
    { cx: 1, cy: 0, rx: 0.46, ry: 0.68, count: 70 },
    { cx: 0, cy: 1, rx: 0.62, ry: 0.52, count: 55 },
] as const

function readColour(el: Element, name: string, fallback: string) {
    return getComputedStyle(el).getPropertyValue(name).trim() || fallback
}

export default function HeroLights() {
    const ref = useRef<HTMLDivElement>(null)
    const canvasRef = useRef<HTMLCanvasElement>(null)

    useEffect(() => {
        const el = ref.current
        const canvas = canvasRef.current
        const card = el?.parentElement
        const ctx = canvas?.getContext("2d")
        if (!el || !card || !canvas || !ctx) return

        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)")
        const fine = window.matchMedia("(hover: hover) and (pointer: fine)")
        if (reduce.matches) return

        let width = 0
        let height = 0
        let dpr = 1
        let visible = false
        let frame = 0
        let last = 0
        const pointer = { x: 0, y: 0, tx: 0, ty: 0, px: -9999, py: -9999, inside: false }

        // Theme colours ("r, g, b") and strength, re-read when the theme flips.
        let colours = ["", ""]
        let strength = 1
        const readTheme = () => {
            colours = [readColour(el, "--pf-mote-teal", "170, 225, 255"), readColour(el, "--pf-mote-indigo", "190, 185, 255")]
            strength = parseFloat(readColour(el, "--pf-mote-alpha", "0.6")) || 0.6
        }
        readTheme()
        const themeObserver = new MutationObserver(readTheme)
        themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-pf-theme"] })

        const motes: Mote[] = []
        const spawn = (m: Partial<Mote> & { source: 0 | 1 }, fresh: boolean): Mote => {
            const s = SOURCES[m.source]
            // Polar from the corner, biased toward it, inside the quarter.
            const a = Math.random() * (Math.PI / 2)
            const r = Math.pow(Math.random(), 0.75) * 0.95
            const dirX = s.cx === 1 ? -1 : 1
            const dirY = s.cy === 0 ? 1 : -1
            const near = Math.random() < 0.1
            const speed = 4 + Math.random() * 9 // px per second
            const heading = Math.random() * Math.PI * 2
            return {
                source: m.source,
                x: (s.cx + dirX * Math.cos(a) * r * s.rx) * width,
                y: (s.cy + dirY * Math.sin(a) * r * s.ry) * height,
                vx: Math.cos(heading) * speed,
                vy: Math.sin(heading) * speed - 2,
                ox: 0,
                oy: 0,
                size: near ? 2.5 + Math.random() * 3.5 : 0.5 + Math.random() * 1.1,
                depth: near ? 0.7 + Math.random() * 0.3 : Math.random() * 0.4,
                phase: Math.random() * Math.PI * 2,
                twinkle: 0.6 + Math.random() * 1.6,
                age: fresh ? 0 : Math.random() * 12,
                life: 7 + Math.random() * 9,
            }
        }

        const resize = () => {
            const box = card.getBoundingClientRect()
            dpr = Math.min(window.devicePixelRatio || 1, 2)
            const resized = Math.abs(box.width - width) > 1 || Math.abs(box.height - height) > 1
            width = box.width
            height = box.height
            canvas.width = Math.round(width * dpr)
            canvas.height = Math.round(height * dpr)
            if (resized) {
                motes.length = 0
                // Fewer motes on a small card: density, not count, is the look.
                const scale = Math.min(1, Math.max(0.45, width / 1180))
                SOURCES.forEach((s, i) => {
                    for (let n = 0; n < Math.round(s.count * scale); n++) motes.push(spawn({ source: i as 0 | 1 }, false))
                })
            }
        }

        // How strongly glow `i` lights the point (1 at its corner, 0 outside).
        const falloff = (i: 0 | 1, x: number, y: number) => {
            const s = SOURCES[i]
            const dx = (x / width - s.cx) / s.rx
            const dy = (y / height - s.cy) / s.ry
            const d = Math.sqrt(dx * dx + dy * dy)
            return d >= 1 ? 0 : Math.pow(1 - d, 1.4)
        }

        const tick = (now: number) => {
            frame = 0
            if (!visible) return
            const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016)
            last = now
            const t = now / 1000

            // Pointer lean (eased), written as CSS variables for the sources.
            pointer.x += (pointer.tx - pointer.x) * EASE
            pointer.y += (pointer.ty - pointer.y) * EASE
            el.style.setProperty("--hx", pointer.x.toFixed(4))
            el.style.setProperty("--hy", pointer.y.toFixed(4))

            ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
            ctx.clearRect(0, 0, width, height)

            for (let i = 0; i < motes.length; i++) {
                let m = motes[i]
                m.age += dt
                if (m.age > m.life) {
                    m = motes[i] = spawn({ source: m.source }, true)
                }

                // A slow, wandering drift: the heading turns on a sine, so
                // paths curl like air currents instead of running straight.
                const turn = Math.sin(t * 0.35 + m.phase) * 0.6 * dt
                const cos = Math.cos(turn)
                const sin = Math.sin(turn)
                const vx = m.vx * cos - m.vy * sin
                m.vy = m.vx * sin + m.vy * cos
                m.vx = vx
                m.x += m.vx * dt
                m.y += m.vy * dt

                // The cursor pushes motes aside; they spring back after.
                if (pointer.inside) {
                    const dx = m.x + m.ox - pointer.px
                    const dy = m.y + m.oy - pointer.py
                    const dist = Math.hypot(dx, dy)
                    if (dist < PUSH_RADIUS && dist > 0.01) {
                        const force = (1 - dist / PUSH_RADIUS) ** 2 * 260 * dt
                        m.ox += (dx / dist) * force
                        m.oy += (dy / dist) * force
                    }
                }
                m.ox *= 1 - Math.min(1, 1.6 * dt)
                m.oy *= 1 - Math.min(1, 1.6 * dt)

                // Near motes shift further with the pointer: parallax depth.
                const x = m.x + m.ox + pointer.x * 26 * m.depth
                const y = m.y + m.oy + pointer.y * 18 * m.depth

                const light = falloff(m.source, x, y)
                if (light <= 0.002) {
                    // Drifted out of the light: start over inside it.
                    if (m.age > 1) m.age = m.life
                    continue
                }
                const envelope = Math.sin(Math.PI * Math.min(1, m.age / m.life))
                const sparkle = 0.55 + 0.45 * Math.sin(t * m.twinkle * 2 + m.phase)
                const alpha = strength * light * envelope * sparkle * (m.depth > 0.6 ? 0.35 : 1)
                if (alpha < 0.01) continue

                const rgb = colours[m.source]
                if (m.depth > 0.6) {
                    const g = ctx.createRadialGradient(x, y, 0, x, y, m.size * 2)
                    g.addColorStop(0, `rgba(${rgb}, ${alpha})`)
                    g.addColorStop(1, `rgba(${rgb}, 0)`)
                    ctx.fillStyle = g
                    ctx.beginPath()
                    ctx.arc(x, y, m.size * 2, 0, Math.PI * 2)
                    ctx.fill()
                } else {
                    ctx.fillStyle = `rgba(${rgb}, ${alpha})`
                    ctx.beginPath()
                    ctx.arc(x, y, m.size, 0, Math.PI * 2)
                    ctx.fill()
                }
            }

            frame = requestAnimationFrame(tick)
        }
        const start = () => {
            if (!frame && visible) {
                last = 0
                frame = requestAnimationFrame(tick)
            }
        }

        resize()
        const ro = new ResizeObserver(resize)
        ro.observe(card)

        // Off screen (or in a background tab) nothing runs at all.
        const io = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting && !document.hidden
            el.toggleAttribute("data-paused", !entry.isIntersecting)
            start()
        })
        io.observe(card)
        const onVisibility = () => {
            visible = !document.hidden && !el.hasAttribute("data-paused")
            start()
        }
        document.addEventListener("visibilitychange", onVisibility)

        const onMove = (event: PointerEvent) => {
            if (event.pointerType !== "mouse" || !fine.matches) return
            const box = card.getBoundingClientRect()
            const px = event.clientX - box.left
            const py = event.clientY - box.top
            pointer.px = px
            pointer.py = py
            pointer.inside = true
            // The cursor light follows exactly; only the lean is eased.
            el.style.setProperty("--cx", `${px}px`)
            el.style.setProperty("--cy", `${py}px`)
            el.setAttribute("data-pointer", "")
            pointer.tx = Math.max(-1, Math.min(1, (px / box.width) * 2 - 1))
            pointer.ty = Math.max(-1, Math.min(1, (py / box.height) * 2 - 1))
        }
        const onLeave = () => {
            el.removeAttribute("data-pointer")
            pointer.inside = false
            pointer.tx = 0
            pointer.ty = 0
        }
        card.addEventListener("pointermove", onMove, { passive: true })
        card.addEventListener("pointerleave", onLeave)

        return () => {
            cancelAnimationFrame(frame)
            ro.disconnect()
            io.disconnect()
            themeObserver.disconnect()
            document.removeEventListener("visibilitychange", onVisibility)
            card.removeEventListener("pointermove", onMove)
            card.removeEventListener("pointerleave", onLeave)
        }
    }, [])

    return (
        <div ref={ref} aria-hidden className="pf-hero-lights">
            <div className="pf-hero-source pf-hero-source--indigo">
                <div className="pf-hero-glow pf-glow-indigo" />
                <div className="pf-hero-aurora" />
            </div>
            <div className="pf-hero-band" />
            <div className="pf-hero-source pf-hero-source--teal">
                <div className="pf-hero-glow pf-glow-teal" />
                <div className="pf-hero-aurora" />
            </div>
            <canvas ref={canvasRef} className="pf-hero-dust" />
            <div className="pf-hero-cursor" />
            <div className="pf-grain" />
        </div>
    )
}
