"use client"

import { useEffect } from "react"
import { useLenis } from "lenis/react"
import { startFocusWiring } from "@/hooks/useFocusSection"

// Scroll-linked rack focus (GSAP ScrollTrigger). A section marked
// `data-focus` is tied to its own scroll progress instead of to a clock: it
// arrives small and far out of focus, sharpens as you bring it up the
// viewport, holds while you read it, and goes soft again if you scroll back.
// Its `.pf-focus-step` children clear over their own, slightly later slice
// of the same scrub (`--focus-step` is the index), so the type inside stays
// volatile for a beat after the frame itself has settled.
//
// One controller for the whole site, mounted in the website layout beside
// RevealController. Sections are not found by scanning the document, as
// RevealController's are: each one registers its element from its own
// effect (`useFocusSection`), because a tween writing inline styles onto a
// segment React has not hydrated yet is a hydration mismatch — see
// hooks/useFocusSection.ts. The controller animates whatever has
// registered, including sections that mount later.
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
const LIVE = "data-focus-live"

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
                teardown = startFocusWiring((element) => {
                    element.setAttribute(LIVE, "")
                    return () => element.removeAttribute(LIVE)
                })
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

            const stop = startFocusWiring((element) => {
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

                element.setAttribute(LIVE, "")
                // Fonts and images land after a section's first measure, and
                // a section that mounts later moves everything below it.
                ScrollTrigger.refresh()

                return () => {
                    timeline.scrollTrigger?.kill()
                    // revert() puts back the inline styles the tweens found,
                    // so nothing is left wearing a blur.
                    timeline.revert()
                    element.removeAttribute(LIVE)
                }
            })

            teardown = () => {
                stop()
                lenis?.off("scroll", onScroll)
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
