"use client"

import { useEffect, useRef } from "react"

// The footer's ambient bluish horizon glow as living light rather than a flat
// static gradient. Matches HeroLights' architecture:
//
// Layers, back to front (CSS in app/globals.css, "Footer lights"):
//   base horizon wash · dual orbiting aurora lobes · luminous horizon core ·
//   top-edge specular rim & halo · atmospheric dust motes · cursor bloom · grain
//
// Performance & accessibility:
//   - Only animates transform, opacity, and CSS variables (no layout/paint thrash).
//   - IntersectionObserver + visibilitychange pause both the canvas loop and CSS
//     keyframes (`data-paused`) whenever the footer is off screen or hidden.
//   - MutationObserver re-reads theme RGBs when `data-pf-theme` switches.
//   - Under `prefers-reduced-motion: reduce`, no dust or motion runs at all.
const EASE = 0.065
const PUSH_RADIUS = 130

type Mote = {
    x: number
    y: number
    vx: number
    vy: number
    ox: number
    oy: number
    size: number
    depth: number
    phase: number
    twinkle: number
    age: number
    life: number
    hueMix: number // 0 = cobalt/periwinkle, 1 = ice-blue highlight
}

// The glow dome anchored at the top-center horizon (keep in step with
// --pf-glow-footer in app/globals.css).
const DOME = { cx: 0.5, cy: 0, rx: 0.65, ry: 0.88, count: 44 } as const

function readVar(el: Element, name: string, fallback: string) {
    return getComputedStyle(el).getPropertyValue(name).trim() || fallback
}

export default function FooterLights() {
    const ref = useRef<HTMLDivElement>(null)
    const canvasRef = useRef<HTMLCanvasElement>(null)

    useEffect(() => {
        const el = ref.current
        const canvas = canvasRef.current
        const footer = el?.parentElement
        const ctx = canvas?.getContext("2d")
        if (!el || !footer || !canvas || !ctx) return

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

        let colours = ["138, 172, 255", "196, 206, 255"]
        let strength = 0.55
        const readTheme = () => {
            colours = [
                readVar(el, "--pf-footer-mote-a", "138, 172, 255"),
                readVar(el, "--pf-footer-mote-b", "196, 206, 255"),
            ]
            strength = parseFloat(readVar(el, "--pf-footer-mote-alpha", "0.55")) || 0.55
        }
        readTheme()
        const themeObserver = new MutationObserver(readTheme)
        themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-pf-theme"] })

        const motes: Mote[] = []
        const spawn = (fresh: boolean): Mote => {
            // Polar within the upper dome, weighted closer to the horizon seam.
            const a = Math.random() * Math.PI
            const r = Math.pow(Math.random(), 0.72) * 0.94
            const near = Math.random() < 0.14
            const speed = 3 + Math.random() * 7
            const heading = Math.random() * Math.PI * 2
            return {
                x: (DOME.cx + Math.cos(a) * r * DOME.rx) * width,
                y: (DOME.cy + Math.sin(a) * r * DOME.ry) * height,
                vx: Math.cos(heading) * speed,
                vy: Math.sin(heading) * speed + 1.2,
                ox: 0,
                oy: 0,
                size: near ? 2.2 + Math.random() * 3.0 : 0.5 + Math.random() * 1.0,
                depth: near ? 0.7 + Math.random() * 0.3 : Math.random() * 0.4,
                phase: Math.random() * Math.PI * 2,
                twinkle: 0.5 + Math.random() * 1.4,
                age: fresh ? 0 : Math.random() * 12,
                life: 8 + Math.random() * 9,
                hueMix: Math.random() < 0.38 ? 1 : 0,
            }
        }

        const resize = () => {
            const box = footer.getBoundingClientRect()
            dpr = Math.min(window.devicePixelRatio || 1, 2)
            const resized = Math.abs(box.width - width) > 1 || Math.abs(box.height - height) > 1
            width = box.width
            height = box.height
            canvas.width = Math.round(width * dpr)
            canvas.height = Math.round(height * dpr)
            if (resized) {
                motes.length = 0
                const scale = Math.min(1, Math.max(0.45, width / 1180))
                const count = Math.round(DOME.count * scale)
                for (let i = 0; i < count; i++) motes.push(spawn(false))
            }
        }

        // Elliptical falloff from the top-center horizon peak.
        const falloff = (x: number, y: number) => {
            const dx = (x / width - DOME.cx) / DOME.rx
            const dy = (y / height - DOME.cy) / DOME.ry
            const d = Math.sqrt(dx * dx + dy * dy)
            return d >= 1 ? 0 : Math.pow(1 - d, 1.5)
        }

        const tick = (now: number) => {
            frame = 0
            if (!visible) return
            const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016)
            last = now
            const t = now / 1000

            pointer.x += (pointer.tx - pointer.x) * EASE
            pointer.y += (pointer.ty - pointer.y) * EASE
            el.style.setProperty("--fx", pointer.x.toFixed(4))
            el.style.setProperty("--fy", pointer.y.toFixed(4))

            ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
            ctx.clearRect(0, 0, width, height)

            for (let i = 0; i < motes.length; i++) {
                let m = motes[i]
                m.age += dt
                if (m.age > m.life) {
                    m = motes[i] = spawn(true)
                }

                // Gentle thermal drift curving across the top glow.
                const turn = Math.sin(t * 0.3 + m.phase) * 0.55 * dt
                const cos = Math.cos(turn)
                const sin = Math.sin(turn)
                const vx = m.vx * cos - m.vy * sin
                m.vy = m.vx * sin + m.vy * cos
                m.vx = vx
                m.x += m.vx * dt
                m.y += m.vy * dt

                if (pointer.inside) {
                    const dx = m.x + m.ox - pointer.px
                    const dy = m.y + m.oy - pointer.py
                    const dist = Math.hypot(dx, dy)
                    if (dist < PUSH_RADIUS && dist > 0.01) {
                        const force = (1 - dist / PUSH_RADIUS) ** 2 * 220 * dt
                        m.ox += (dx / dist) * force
                        m.oy += (dy / dist) * force
                    }
                }
                m.ox *= 1 - Math.min(1, 1.6 * dt)
                m.oy *= 1 - Math.min(1, 1.6 * dt)

                const x = m.x + m.ox + pointer.x * 22 * m.depth
                const y = m.y + m.oy + pointer.y * 12 * m.depth

                const light = falloff(x, y)
                if (light <= 0.002) {
                    if (m.age > 1) m.age = m.life
                    continue
                }

                const envelope = Math.sin(Math.PI * Math.min(1, m.age / m.life))
                const sparkle = 0.55 + 0.45 * Math.sin(t * m.twinkle * 1.9 + m.phase)
                const alpha = strength * light * envelope * sparkle * (m.depth > 0.6 ? 0.35 : 1)
                if (alpha < 0.01) continue

                const rgb = colours[m.hueMix]
                if (m.depth > 0.6) {
                    const g = ctx.createRadialGradient(x, y, 0, x, y, m.size * 2.2)
                    g.addColorStop(0, `rgba(${rgb}, ${alpha})`)
                    g.addColorStop(1, `rgba(${rgb}, 0)`)
                    ctx.fillStyle = g
                    ctx.beginPath()
                    ctx.arc(x, y, m.size * 2.2, 0, Math.PI * 2)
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
        ro.observe(footer)

        const io = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting && !document.hidden
            el.toggleAttribute("data-paused", !entry.isIntersecting)
            start()
        })
        io.observe(footer)

        const onVisibility = () => {
            visible = !document.hidden && !el.hasAttribute("data-paused")
            start()
        }
        document.addEventListener("visibilitychange", onVisibility)

        const onMove = (event: PointerEvent) => {
            if (event.pointerType !== "mouse" || !fine.matches) return
            const box = footer.getBoundingClientRect()
            const px = event.clientX - box.left
            const py = event.clientY - box.top
            pointer.px = px
            pointer.py = py
            pointer.inside = true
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
        footer.addEventListener("pointermove", onMove, { passive: true })
        footer.addEventListener("pointerleave", onLeave)

        return () => {
            cancelAnimationFrame(frame)
            ro.disconnect()
            io.disconnect()
            themeObserver.disconnect()
            document.removeEventListener("visibilitychange", onVisibility)
            footer.removeEventListener("pointermove", onMove)
            footer.removeEventListener("pointerleave", onLeave)
        }
    }, [])

    return (
        <div ref={ref} aria-hidden className="pf-footer-lights">
            <div className="pf-footer-base pf-glow-footer" />
            <div className="pf-footer-aurora">
                <div className="pf-footer-core" />
            </div>
            <div className="pf-footer-rim-halo" />
            <div className="pf-footer-rim" />
            <canvas ref={canvasRef} className="pf-footer-dust" />
            <div className="pf-footer-cursor" />
            <div className="pf-grain" />
        </div>
    )
}
