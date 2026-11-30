import { useEffect, useRef } from "react"

// Registry that joins a rack-focus section to the one FocusController
// (components/Application/Website/FocusController.tsx).
//
// The indirection is the point. The controller mounts with the website
// layout, so its effect runs while a page segment is still only server
// HTML: React hydrates Suspense boundaries in their own, later commits.
// Writing GSAP's start styles (and `data-focus-live`) onto markup React
// has not claimed yet is a hydration mismatch — React compares the DOM it
// finds against the props it rendered, reports every attribute it did not
// write, and leaves them alone. So a section hands its element over from
// its own effect instead, which only runs once React owns that DOM, and
// the controller animates whatever has registered by then.
//
// `wire` returns the matching unwire, so a section that unmounts (a client
// navigation away) takes its ScrollTriggers with it.
type Wire = (element: HTMLElement) => () => void

const sections = new Set<HTMLElement>()
const unwire = new WeakMap<HTMLElement, () => void>()
let wire: Wire | null = null

// Attach the returned ref to the `[data-focus]` element. Registration is
// deliberately not keyed on the attribute: the attribute is the CSS hook
// for the start state, this is the handover.
export default function useFocusSection<T extends HTMLElement = HTMLDivElement>() {
    const ref = useRef<T>(null)

    useEffect(() => {
        const element = ref.current
        if (!element) return

        sections.add(element)
        if (wire) unwire.set(element, wire(element))

        return () => {
            sections.delete(element)
            unwire.get(element)?.()
            unwire.delete(element)
        }
    }, [])

    return ref
}

// Called by the controller once it can animate: wires every section that
// is already mounted, and every one that mounts later. The returned stop
// unwires them all again.
export function startFocusWiring(next: Wire) {
    wire = next
    for (const element of sections) {
        if (!unwire.has(element)) unwire.set(element, next(element))
    }

    return () => {
        wire = null
        for (const element of sections) {
            unwire.get(element)?.()
            unwire.delete(element)
        }
    }
}
