"use client"

import { useEffect } from "react"
import { useLenis } from "lenis/react"

// Scroll-linked rack focus (GSAP ScrollTrigger). A section marked
// `data-focus` is tied to its own scroll progress instead of to a clock: it
// arrives small and far out of focus, sharpens as you bring it up the
// viewport, holds while you read it, and goes soft again if you scroll back.
// Its `.pf-focus-step` children clear over their own, slightly later slice
// of the same scrub (`--focus-step` is the index), so the type inside stays
// volatile for a beat after the frame itself has settled.
//
// One controller for the whole site, mounted in the website layout beside
// RevealController — and the same shape: a WeakSet so an element is only
// ever wired once, and a MutationObserver (batched to one scan per frame)
// for sections that arrive later, e.g. after a client navigation.
//
// GSAP is loaded on demand, so the ~60 kB it costs never sits in the first
// paint of a page with no focus section. Until it is up, the CSS in
// globals.css holds the start state; the controller marks each element
// `data-focus-live` once its tweens have written their own inline styles,
// which hands ownership over without a frame in between. If the import
// fails the mark still goes on, so a chunk that never arrives shows the
// content rather than hiding it for good.
//
// Steps animate `filter` and `transform` only. Opacity and the `translate`
// property are left alone on purpose: inside a carousel card they belong to
// the slide change, and an inline opacity from here would outrank it and
// strand the copy of a card that is no longer the one being read.
const FRAME_FROM = { opacity: 0, scale: 0.9, y: 24, filter: "blur(18px)" }
const FRAME_TO = { opacity: 1, scale: 1, y: 0, filter: "blur(0px)", ease: "none", duration: 1 }
const STEP_FROM = { scale: 0.97, y: 10, filter: "blur(10px)" }
const STEP_TO = { scale: 1, y: 0, filter: "blur(0px)", ease: "none", duration: 0.7 }
// Where the scrub runs, as the section's top crosses the viewport: soft at
// 92% of the way down, sharp by 38%.
const START = "top 92%"
const END = "top 38%"
const SELECTOR = "[data-focus]"

export default function FocusController() {
    const lenis = useLenis()

    useEffect(() => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return

        let cancelled = false
        let teardown: (() => void) | undefined

        const setup = async () => {
            const modules = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).catch(() => null)
            if (cancelled) return
            if (!modules) {
                for (const element of document.querySelectorAll(SELECTOR)) element.setAttribute("data-focus-live", "")
                return
            }
            const [{ gsap }, { ScrollTrigger }] = modules
            gsap.registerPlugin(ScrollTrigger)

            // Lenis animates the real scroll position and ScrollTrigger only
            // listens for native scroll events, which it can miss mid-glide,
            // so drive its updates from Lenis instead.
            const onScroll = () => ScrollTrigger.update()
            lenis?.on("scroll", onScroll)
            // A long frame (a tab coming back, a heavy paint) must not make
            // GSAP skip ahead: the scrub is a position, not a duration.
            gsap.ticker.lagSmoothing(0)

            const wired = new WeakSet<Element>()
            const build = (element: Element) => {
                const timeline = gsap.timeline({
                    scrollTrigger: { trigger: element, start: START, end: END, scrub: 0.6, invalidateOnRefresh: true },
                })
                timeline.fromTo(element, FRAME_FROM, FRAME_TO, 0)

                for (const step of element.querySelectorAll<HTMLElement>(".pf-focus-step")) {
                    // Off-screen carousel cards are inert: they are not on
                    // screen to clear, and their copy has an entrance of its
                    // own for when they become the card being read.
                    if (step.closest("[inert]")) continue
                    const index = Number(step.style.getPropertyValue("--focus-step")) || 0
                    timeline.fromTo(step, STEP_FROM, STEP_TO, 0.1 + index * 0.09)
                }

                element.setAttribute("data-focus-live", "")
            }

            let frame = 0
            const scan = () => {
                frame = 0
                for (const element of document.querySelectorAll(SELECTOR)) {
                    if (wired.has(element)) continue
                    wired.add(element)
                    build(element)
                }
            }
            scan()
            // Fonts and images land after that first measure.
            ScrollTrigger.refresh()

            const observer = new MutationObserver(() => {
                if (!frame) frame = requestAnimationFrame(scan)
            })
            observer.observe(document.body, { childList: true, subtree: true })

            teardown = () => {
                if (frame) cancelAnimationFrame(frame)
                observer.disconnect()
                lenis?.off("scroll", onScroll)
                for (const trigger of ScrollTrigger.getAll()) trigger.kill()
                for (const element of document.querySelectorAll(SELECTOR)) element.removeAttribute("data-focus-live")
            }
        }

        void setup()

        return () => {
            cancelled = true
            teardown?.()
        }
    }, [lenis])

    return null
}
