"use client"

import { useEffect, useRef, type KeyboardEvent } from "react"
import Image from "next/image"
import { useLenis } from "lenis/react"
import PhoneMockup from "@/components/Application/Website/designer/PhoneMockup"
import type { KeyScreen } from "@/lib/content/projects"
import { revealDelay } from "@/lib/motion"
import { cn } from "@/lib/utils"

// The design's horizontal strip of key screens: 280px phones 24px apart
// (220px / 16px on phones), each captioned underneath, running off the right
// edge so the next one peeks in. Bleeds to the viewport edge while its first
// phone lines up with the 1180px frame (padding = the frame's gutter).
//
// Not a scroll box: the strip is a pinned scroll scene. The track is the
// stage's height plus however far the strip overflows; the stage sticks
// (vertically centred, never under the local nav) for that stretch, and the
// page's own scroll slides the strip sideways — first phone at the gutter
// when it pins, last one at the far gutter when it lets go. Wheel, trackpad,
// touch, keyboard and Lenis all scroll the page, so nothing gets trapped in
// an inner scroller. ←/→ on the focused strip glide the page one phone on.
//
// Without JS the stage stays a plain native sideways scroller (the class
// list's default), so every screen is still reachable; the effect swaps it
// to `overflow-x: clip` once it has measured the track. Clip (not hidden)
// leaves the y axis visible, so the hover lift and shadows are never cut.
//
// Motion: phones fade up one after another as the strip enters; hovering a
// phone lifts it 6px.
export default function ScreenRail({ items, projectName }: { items: KeyScreen[]; projectName: string }) {
    const trackRef = useRef<HTMLDivElement>(null)
    const stageRef = useRef<HTMLDivElement>(null)
    const rowRef = useRef<HTMLDivElement>(null)
    // How far the strip travels, and the sticky offset — read by the key handler.
    const scene = useRef({ distance: 0, step: 0 })
    const lenis = useLenis()

    useEffect(() => {
        const track = trackRef.current
        const stage = stageRef.current
        const row = rowRef.current
        if (!track || !stage || !row) return

        let frame = 0
        // Styles are written to the DOM directly (React never sets them), so the
        // server markup and the first client render stay identical.
        const place = () => {
            frame = 0
            const { distance } = scene.current
            if (distance <= 0) return
            const stickyTop = parseFloat(getComputedStyle(stage).top) || 0
            const progress = Math.min(1, Math.max(0, (stickyTop - track.getBoundingClientRect().top) / distance))
            row.style.transform = `translate3d(${(-progress * distance).toFixed(2)}px, 0, 0)`
        }
        const schedule = () => {
            if (!frame) frame = requestAnimationFrame(place)
        }
        const measure = () => {
            // Natural width of the strip (padding included) minus what the stage shows.
            const distance = Math.max(0, Math.ceil(row.scrollWidth - stage.clientWidth))
            const first = row.querySelector("figure")
            const gap = parseFloat(getComputedStyle(row).columnGap) || 0
            scene.current = { distance, step: first ? first.getBoundingClientRect().width + gap : 0 }
            const pinned = distance > 0
            track.style.height = pinned ? `${stage.offsetHeight + distance}px` : ""
            stage.dataset.pinned = pinned ? "true" : "false"
            stage.style.setProperty("--rail-h", `${stage.offsetHeight}px`)
            if (!pinned) row.style.transform = ""
            place()
        }

        measure()
        const resize = new ResizeObserver(measure)
        resize.observe(stage)
        resize.observe(row)
        // Lenis drives the window's native scroll position, so this fires for
        // its glides as well as for native scrolling.
        window.addEventListener("scroll", schedule, { passive: true })
        return () => {
            resize.disconnect()
            window.removeEventListener("scroll", schedule)
            cancelAnimationFrame(frame)
        }
    }, [])

    // ←/→ move the strip one phone by scrolling the page (1px of scroll = 1px
    // of travel while pinned), clamped to the pinned stretch.
    const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return
        const { distance, step } = scene.current
        const track = trackRef.current
        const stage = stageRef.current
        if (distance <= 0 || !track || !stage) return
        event.preventDefault()
        const stickyTop = parseFloat(getComputedStyle(stage).top) || 0
        const start = window.scrollY + track.getBoundingClientRect().top - stickyTop
        const travelled = Math.min(distance, Math.max(0, window.scrollY - start))
        // Snap to the next whole phone in the pressed direction.
        const index = event.key === "ArrowRight" ? Math.floor(travelled / step + 0.01) + 1 : Math.ceil(travelled / step - 0.01) - 1
        const target = start + Math.min(distance, Math.max(0, index * step))
        if (lenis) lenis.scrollTo(target)
        else window.scrollTo(0, target)
    }

    return (
        <div ref={trackRef} className="relative">
            <div
                ref={stageRef}
                role="region"
                aria-label={`${projectName} key screens`}
                tabIndex={0}
                onKeyDown={onKeyDown}
                className={cn(
                    // Pinned: vertically centred in the viewport, but never higher than
                    // just under the floating header / local nav.
                    "data-[pinned=true]:sticky data-[pinned=true]:top-[max(7rem,calc((100svh-var(--rail-h,700px))/2))] data-[pinned=true]:overflow-x-clip",
                    // No JS (or nothing to travel): a plain native sideways strip. Setting
                    // overflow-x there clips the y axis too, so pt-8 gives the hover lift and
                    // shadows room and -mt-8 hands it back (it only overlaps the empty bottom
                    // padding of ProjectScreens' header).
                    "-mt-8 overflow-x-auto pt-8 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
                    "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-pf-lilac"
                )}
            >
                <div
                    ref={rowRef}
                    className="flex w-max gap-4 px-4 will-change-transform sm:gap-6 sm:px-[max(50px,calc((100%-1180px)/2))]"
                >
                    {items.map((item, index) => (
                        <figure key={item.title} data-reveal="up" style={revealDelay(Math.min(index, 5) * 80)} className="w-[220px] shrink-0 sm:w-[280px]">
                            <div className="group">
                                <div className="aspect-[280.5/586] transition-[translate] duration-500 ease-(--ease-pf) group-hover:-translate-y-1.5">
                                    {item.image ? (
                                        <Image
                                            src={item.image.src}
                                            alt={item.image.alt}
                                            width={item.image.width}
                                            height={item.image.height}
                                            sizes="(min-width: 640px) 280px, 220px"
                                            draggable={false}
                                            // Matched to the drawn PhoneMockup beside it, so every phone in the
                                            // strip has the same top, bottom and caption gap: the mockup is
                                            // 100% − 12px tall with a 4.5px ring drawn outside it (box-shadow),
                                            // so its outer edge runs from −4.5px to 100% − 7.5px. The render
                                            // includes its own frame, so it gets that whole span. The shadow is
                                            // the mockup's box-shadow as a drop-shadow, so it follows the
                                            // phone's outline — at half the blur, because drop-shadow's blur is
                                            // a standard deviation and box-shadow's is twice that.
                                            className="relative -top-[4.5px] mx-auto h-[calc(100%-3px)] w-auto drop-shadow-[13px_19px_12.5px_rgba(13,24,59,0.47)]"
                                        />
                                    ) : (
                                        <PhoneMockup
                                            screen={null}
                                            label={projectName}
                                            variant={index % 2 ? "back" : "front"}
                                            sizes="280px"
                                            className="mx-auto h-[calc(100%-12px)] w-auto"
                                        />
                                    )}
                                </div>
                                <figcaption className="mt-[18px] text-center text-base leading-[1.08] font-medium tracking-[-0.03em] text-pf-ink">
                                    {item.title}
                                </figcaption>
                            </div>
                        </figure>
                    ))}
                </div>
            </div>
        </div>
    )
}
