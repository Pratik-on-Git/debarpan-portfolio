"use client"

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react"
import { endPreload, guardScrollTop, PRELOAD_ATTR, PRELOAD_KEY, settleScroll } from "@/lib/preloader"
import { SITE } from "@/lib/site"

// The first-visit loader: a curtain in the theme's own greys, the name
// rising letter by letter out of its mask while the page loads behind it,
// then the curtain drops away in columns, left to right, and the page's own
// first-paint motion (the hero's rack focus, the headline's line rise) plays
// as it is uncovered. When it plays at all is lib/preloader.ts's call.
//
//   load   (first paint, CSS only — no wait for JS) the name's letters rise
//          and rack into focus one after another, the counter rises. Once
//          hydrated, the counter (and the light behind the name) follow
//          real progress: fonts, the images on screen, window load.
//   ready  the screen empties before anything moves: the name fades out
//          letter by letter, left to right, going soft as it goes; the
//          light dims and the counter slips up out of its mask.
//   exit   the empty columns drop (left first), each leading edge casting
//          a soft shadow on the page as it uncovers it. The page is handed
//          back a beat in (endPreload).
//   done   unmounted.
//
// Each column clips its own full-viewport copy of the face, offset by its
// position, so the four read as one seamless screen until they part. Only CSS variables change per frame (progress, counter digits);
// the four copies follow them for free.
//
// Progress is honest but never rushed: it can't get ahead of what has
// loaded, nor of a floor that gives the letters time to land (MIN_MS from
// navigation start), and MAX_MS caps a slow resource.
//
// The curtain always opens at the very top of the page — never at a `#hash`
// section or a scroll position the browser restored, not even one restored
// late, after the curtain is gone (settleScroll / guardScrollTop,
// lib/preloader.ts).

type Phase = "load" | "ready" | "exit" | "done"

const COLUMNS = [0, 1, 2, 3] as const

// Timeline, in ms. Keep the fade and drop in step with app/globals.css
// ("Preloader"): the name fades over 0.6s + 32ms a letter, a column drops
// over 1.4s + 70ms a column.
const MIN_MS = 2100
const MAX_MS = 4500
// 100% holds for a beat before anything leaves, so it reads as arrived.
const HOLD_MS = 280
const READY_MS = 600 + (SITE.name.replace(/\s+/g, "").length - 1) * 32 + 140
const RELEASE_MS = 90
const EXIT_MS = 1400 + (COLUMNS.length - 1) * 70 + 80
// How quickly the shown progress catches up with the real one: the time
// constant of an exponential approach, so it glides the same at 60Hz and
// 120Hz instead of a fixed share per frame.
const CHASE_MS = 140

const clamp01 = (value: number) => Math.min(1, Math.max(0, value))
// The floor's pace: an S-curve, so the count starts gently, runs through the
// middle with the letters and settles into 100 instead of racing to 80 and
// crawling the rest of the way.
const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)

const vars = (entries: Record<string, string | number>) => entries as CSSProperties

const inView = (element: Element) => {
    const rect = element.getBoundingClientRect()
    return rect.bottom > 0 && rect.top < window.innerHeight && rect.width > 0
}

function Face() {
    const words = SITE.name.toUpperCase().split(/\s+/)
    // Each glyph's place in the whole name, so the rise runs on across words.
    const starts = words.map((_, w) => words.slice(0, w).join("").length)

    return (
        <>
            <span className="pf-loader-grain" />
            <span className="pf-loader-glow" />

            <div className="absolute inset-0 grid place-items-center px-6">
                <div>
                    <p className="pf-loader-name">
                        {words.map((word, w) => (
                            <span key={`${word}-${w}`} className="pf-loader-word">
                                {[...word].map((glyph, g) => (
                                    <span key={g} className="pf-loader-glyph" style={vars({ "--i": starts[w] + g })}>
                                        {glyph}
                                    </span>
                                ))}
                            </span>
                        ))}
                    </p>
                </div>
            </div>

            <div className="absolute right-6 bottom-6 sm:right-[50px] sm:bottom-9">
                <span className="pf-loader-mask pf-loader-count font-mono text-pf-cream">
                    <span className="pf-loader-rise" style={vars({ "--k": 2 })}>
                        {/* Written by the loader each frame (all four copies). */}
                        <span className="pf-loader-number">000</span>
                        <span className="pf-loader-percent">%</span>
                    </span>
                </span>
            </div>
        </>
    )
}

export default function Preloader() {
    const ref = useRef<HTMLDivElement>(null)
    const [phase, setPhase] = useState<Phase>("load")

    // React's development remount resets <html> to its own attributes and
    // drops the one the inline script set; put it back before paint while
    // the loader still owns the page. A no-op in production.
    useLayoutEffect(() => {
        if (window.__dpPreload === "on") document.documentElement.setAttribute(PRELOAD_ATTR, "")
    }, [])

    useEffect(() => {
        const root = ref.current
        let frame = 0
        // Not playing (a reload, a later visit, reduced motion): the markup
        // was display: none all along; drop it.
        if (!root || window.__dpPreload !== "on") {
            frame = requestAnimationFrame(() => setPhase("done"))
            return () => cancelAnimationFrame(frame)
        }

        // From here on this component releases the page, not the script's
        // safety timer, and later loads in this tab skip the loader.
        window.__dpPreloadOwned = true
        try {
            sessionStorage.setItem(PRELOAD_KEY, "1")
        } catch {
            // Storage blocked: the script would not have started it anyway.
        }

        // Chrome restores a reload's scroll position early, sometimes before
        // the script's "manual" can stop it, and sometimes late; put the page
        // at the top now (so the on-screen images measured below are the ones
        // the curtain will open on) and hold it there until the page is the
        // visitor's.
        settleScroll()
        guardScrollTop()

        const timers: number[] = []
        let fonts = 0
        let loaded = document.readyState === "complete" ? 1 : 0
        void document.fonts.ready.then(() => (fonts = 1))
        const onLoad = () => {
            loaded = 1
            settleScroll()
        }
        window.addEventListener("load", onLoad, { once: true })

        // The images the visitor will see the moment the curtain opens;
        // lazy ones further down load as they come, as usual.
        const images = Array.from(document.images).filter((image) => !root.contains(image) && (image.loading !== "lazy" || inView(image)))
        let settled = 0
        const onImage = () => settled++
        for (const image of images) {
            if (image.complete) settled++
            else {
                image.addEventListener("load", onImage, { once: true })
                image.addEventListener("error", onImage, { once: true })
            }
        }

        // A plain figure, counted, not rolled: wheels chasing a value that
        // changes every frame are caught half-turned in any still frame.
        const numbers = Array.from(root.querySelectorAll<HTMLElement>(".pf-loader-number"))
        let shown = 0
        let last = performance.now()
        let lastPercent = -1
        const write = (value: number) => {
            root.style.setProperty("--pf-load", value.toFixed(4))
            const percent = Math.floor(value * 100 + 1e-6)
            if (percent === lastPercent) return
            lastPercent = percent
            const text = String(percent).padStart(3, "0")
            for (const number of numbers) number.textContent = text
        }

        // The page is still fully covered at both calls: once as the name
        // starts to fade, and again just before the first column moves, in
        // case anything late (a font swap, an image) shifted the layout.
        const finish = () => timers.push(window.setTimeout(fade, HOLD_MS))
        const fade = () => {
            settleScroll()
            setPhase("ready")
            timers.push(
                window.setTimeout(() => {
                    settleScroll()
                    setPhase("exit")
                    timers.push(window.setTimeout(endPreload, RELEASE_MS))
                    timers.push(
                        window.setTimeout(() => {
                            endPreload()
                            setPhase("done")
                        }, EXIT_MS)
                    )
                }, READY_MS)
            )
        }

        const tick = () => {
            const now = performance.now()
            const real = now > MAX_MS ? 1 : 0.2 * fonts + 0.55 * (images.length ? settled / images.length : 1) + 0.25 * loaded
            const floor = easeInOut(clamp01((now - 200) / (MIN_MS - 200)))
            const goal = Math.min(real, floor)
            const step = 1 - Math.exp(-(now - last) / CHASE_MS)
            last = now
            shown += (goal - shown) * step
            if (goal - shown < 0.002) shown = goal
            write(shown)
            if (shown >= 1) return finish()
            frame = requestAnimationFrame(tick)
        }
        frame = requestAnimationFrame(tick)

        return () => {
            cancelAnimationFrame(frame)
            for (const timer of timers) clearTimeout(timer)
            window.removeEventListener("load", onLoad)
            for (const image of images) {
                image.removeEventListener("load", onImage)
                image.removeEventListener("error", onImage)
            }
        }
    }, [])

    if (phase === "done") return null

    return (
        <div ref={ref} data-pf-loader="" data-phase={phase} className="pf-loader" aria-hidden="true">
            {COLUMNS.map((column) => (
                <div key={column} className="pf-loader-col" style={vars({ "--col": column })}>
                    <div className="pf-loader-clip">
                        <div className="pf-loader-face">
                            <Face />
                        </div>
                    </div>
                </div>
            ))}
        </div>
    )
}
