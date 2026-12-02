"use client"

import { useEffect } from "react"
import { DEFAULT_CORNER_K, squircleRingMask, squirclePath, type Radii } from "@/lib/squircle"

// Draws the site's continuous ("squircle") corner in browsers that can't.
//
// Every rounded box on the site has `corner-shape: superellipse(1.78)`
// (app/globals.css, "Continuous corners") — Figma's 60% corner smoothing, the
// iOS corner. Chrome and Edge draw it natively and this component does
// nothing there. Safari (so every browser on an iPhone or iPad) and Firefox
// ignore `corner-shape` and would show plain circular corners, so here each
// rounded element gets the same curve as a `clip-path: path()` computed at its
// own size (lib/squircle.ts), redrawn whenever that size changes:
//
// - `data-pf-sq` marks a polyfilled element. Its CSS (globals.css) sets the
//   border radius to 0 — the clip makes the corner, and a square overflow
//   clip lets pictures run into it, instead of a round clip leaving wedges of
//   background inside the curve — and applies the clip path.
// - A border can't follow a clip path (it would be cut off along the curve),
//   so a bordered element also gets `ring`: an `::after` painted in the
//   element's own border colour (`border-color: inherit`, so hover and focus
//   colours still transition) and masked to the ring between the outer and
//   inner outlines. `pos` makes a static element its containing block.
//
// Left alone, keeping their circular fallback: circles and pills
// (`rounded-full`, or a circle-sized radius), elements with their own clip
// path or mask, elements with a box shadow (the clip would cut it off: focus
// rings, shadowed popovers), form controls and images with a border (no
// `::after`), elements whose content overflows them visibly, borders that
// differ per side, and an element whose `::after` is already in use. While
// an element has `:focus-visible` its own radius comes back, so the focus
// outline isn't clipped.
//
// An element can tune its curve with `--pf-corner-k` (the superellipse K)
// and `--pf-corner-scale` (radius multiplier) — both registered, not
// inherited (see globals.css). ScreenDetailDialog uses them for its
// co-measured 1.24 corner.
//
// Hydration: attributes written onto markup React hasn't hydrated yet are a
// mismatch, so an element is processed once React's fiber is on it (with a
// fallback for markup React doesn't own), as RevealController does.
const ATTR = "data-pf-sq"
const HYDRATION_WAIT_MS = 1500
const NO_PSEUDO = new Set(["INPUT", "TEXTAREA", "SELECT", "IMG", "VIDEO", "CANVAS", "IFRAME", "OBJECT", "EMBED", "HR", "BR"])

function isHydrated(element: Element) {
    for (const key in element) {
        if (key.startsWith("__reactFiber$")) return true
    }
    return false
}

// A computed corner radius ("12px", "50%", "20px 10px") → px, or NaN for an
// elliptical corner, which the polyfill doesn't model.
function cornerRadius(value: string, width: number, height: number) {
    const parts = value.trim().split(/\s+/)
    const toPx = (part: string, basis: number) => (part.endsWith("%") ? (parseFloat(part) / 100) * basis : parseFloat(part) || 0)
    const x = toPx(parts[0], width)
    const y = toPx(parts[1] ?? parts[0], height)
    return Math.abs(x - y) < 0.5 ? x : NaN
}

// Would making `element` positioned change the containing block of one of
// its absolutely positioned descendants?
function hasEscapingAbsolutes(element: HTMLElement) {
    for (const child of element.querySelectorAll<HTMLElement>("*")) {
        const position = getComputedStyle(child).position
        if (position === "absolute" && !(child.offsetParent && element.contains(child.offsetParent))) return true
    }
    return false
}

const VARS = ["--pf-sq-clip", "--pf-sq-ring", "--pf-sq-bw", "--pf-sq-bh", "--pf-sq-bv"]

function clear(element: HTMLElement) {
    if (!element.hasAttribute(ATTR)) return
    element.removeAttribute(ATTR)
    for (const name of VARS) element.style.removeProperty(name)
}

// Returns whether the element is (still) polyfilled, so the caller knows to
// keep watching its size.
function apply(element: HTMLElement): boolean {
    // Read the authored radius, not the 0 our own attribute forces.
    const previous = element.getAttribute(ATTR)
    if (previous !== null) element.removeAttribute(ATTR)
    const style = getComputedStyle(element)
    const width = element.offsetWidth
    const height = element.offsetHeight

    const skip = () => {
        if (previous !== null) for (const name of VARS) element.style.removeProperty(name)
        return false
    }

    if (!width || !height || style.display === "none" || style.display === "contents" || style.display === "inline") return skip()
    const radii: Radii = {
        tl: cornerRadius(style.borderTopLeftRadius, width, height),
        tr: cornerRadius(style.borderTopRightRadius, width, height),
        br: cornerRadius(style.borderBottomRightRadius, width, height),
        bl: cornerRadius(style.borderBottomLeftRadius, width, height),
    }
    const values = Object.values(radii)
    if (values.some(Number.isNaN) || values.every((value) => value < 0.5)) return skip()
    // Circles and pills keep their round ends.
    if (element.className && typeof element.className === "string" && element.className.includes("rounded-full")) return skip()
    if (Math.abs(width - height) < 1 && Math.min(...values) >= width / 2 - 0.5) return skip()
    if (Math.min(...values) > 1e4) return skip()
    // Its own clip or mask, or a shadow the clip would cut off.
    if (style.clipPath !== "none" || (style.maskImage && style.maskImage !== "none") || (style.webkitMaskImage && style.webkitMaskImage !== "none")) return skip()
    if (style.boxShadow !== "none") return skip()
    // Content spilling out of a box that doesn't clip it would be cut.
    // (scrollWidth/Height measure the content's extent against the padding
    // box, which is what clientWidth/Height are.)
    if (style.overflowX === "visible" && style.overflowY === "visible" && (element.scrollWidth > element.clientWidth + 1 || element.scrollHeight > element.clientHeight + 1)) return skip()

    const borders = [style.borderTopWidth, style.borderRightWidth, style.borderBottomWidth, style.borderLeftWidth].map((value) => parseFloat(value) || 0)
    const border = borders[0]
    let flags = "clip"
    if (borders.some((value) => value > 0)) {
        if (borders.some((value) => Math.abs(value - border) > 0.01)) return skip()
        if (NO_PSEUDO.has(element.tagName)) return skip()
        const after = getComputedStyle(element, "::after").content
        if (after && after !== "none" && after !== "normal") return skip()
        if (style.position === "static") {
            if (hasEscapingAbsolutes(element)) return skip()
            flags += " pos"
        }
        flags += " ring"
    }

    const k = parseFloat(style.getPropertyValue("--pf-corner-k")) || DEFAULT_CORNER_K
    const scale = parseFloat(style.getPropertyValue("--pf-corner-scale")) || 1
    const scaled: Radii = { tl: radii.tl * scale, tr: radii.tr * scale, br: radii.br * scale, bl: radii.bl * scale }

    element.style.setProperty("--pf-sq-clip", `path("${squirclePath(width, height, scaled, k)}")`)
    if (flags.includes("ring")) {
        element.style.setProperty("--pf-sq-ring", squircleRingMask(width, height, scaled, k, border))
        element.style.setProperty("--pf-sq-bw", `${border}px`)
        element.style.setProperty("--pf-sq-bh", `${Math.ceil(height / 2)}px`)
        element.style.setProperty("--pf-sq-bv", `${Math.ceil(width / 2)}px`)
    } else {
        for (const name of VARS.slice(1)) element.style.removeProperty(name)
    }
    element.setAttribute(ATTR, flags)
    return true
}

export default function SquirclePolyfill() {
    useEffect(() => {
        if (typeof CSS === "undefined" || CSS.supports("corner-shape", "superellipse(2)")) return

        const watched = new Set<HTMLElement>()
        const pending = new Set<HTMLElement>()
        const waiting = new Map<HTMLElement, number>()
        let frame = 0

        const resizeObserver = new ResizeObserver((entries) => {
            for (const entry of entries) queue(entry.target as HTMLElement)
        })

        const process = (element: HTMLElement) => {
            if (!element.isConnected) {
                watched.delete(element)
                resizeObserver.unobserve(element)
                return
            }
            if (apply(element)) {
                if (!watched.has(element)) {
                    watched.add(element)
                    resizeObserver.observe(element)
                }
            } else if (watched.has(element)) {
                watched.delete(element)
                resizeObserver.unobserve(element)
            }
        }

        const flush = () => {
            frame = 0
            const now = performance.now()
            for (const [element, since] of waiting) {
                if (!element.isConnected) waiting.delete(element)
                else if (isHydrated(element) || now - since > HYDRATION_WAIT_MS) {
                    waiting.delete(element)
                    pending.add(element)
                }
            }
            const batch = [...pending]
            pending.clear()
            for (const element of batch) process(element)
            if (waiting.size) frame = requestAnimationFrame(flush)
        }

        function queue(element: HTMLElement) {
            if (isHydrated(element)) pending.add(element)
            else if (!waiting.has(element)) waiting.set(element, performance.now())
            if (!frame) frame = requestAnimationFrame(flush)
        }

        const scan = (root: Element) => {
            if (root instanceof HTMLElement) queue(root)
            for (const element of root.getElementsByTagName("*")) if (element instanceof HTMLElement) queue(element)
        }

        scan(document.body)

        const mutationObserver = new MutationObserver((records) => {
            for (const record of records) {
                if (record.type === "attributes") {
                    if (record.target instanceof HTMLElement) queue(record.target)
                } else {
                    for (const node of record.addedNodes) if (node instanceof Element) scan(node)
                    for (const node of record.removedNodes) {
                        if (node instanceof HTMLElement && watched.has(node)) {
                            watched.delete(node)
                            resizeObserver.unobserve(node)
                        }
                    }
                }
            }
        })
        mutationObserver.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["class"] })

        // A breakpoint can give an element a radius it didn't have (or take it
        // away) without changing its size: look again once resizing settles.
        let resizeTimer = 0
        const onResize = () => {
            window.clearTimeout(resizeTimer)
            resizeTimer = window.setTimeout(() => scan(document.body), 200)
        }
        window.addEventListener("resize", onResize)

        return () => {
            cancelAnimationFrame(frame)
            window.clearTimeout(resizeTimer)
            window.removeEventListener("resize", onResize)
            mutationObserver.disconnect()
            resizeObserver.disconnect()
            for (const element of watched) clear(element)
        }
    }, [])

    return null
}
