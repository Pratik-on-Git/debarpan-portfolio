"use client"

import { useEffect, useRef, useState, type CSSProperties } from "react"
import Image from "next/image"
import type { Feature, RoomBed } from "@/lib/content/projects"
import { cn } from "@/lib/utils"

// Design px → cqw of the 580px feature card, so the whole view scales as one.
const c = (px: number) => `${(px / 5.8).toFixed(3)}cqw`

const CARD = 580
// The design's "Bed Occupied" pill: 263 × 61 at y 139, 19px type.
const PILL_W = 263
const PILL_H = 61
const PILL_TOP = 139
const PILL_INSET = 20
// The beds' height band in the picture (headboards to feet).
const BED_TOP = 40
const BED_BOTTOM = 250
// The sleeper's head in the picture, where the "z"s rise from.
const SNOOZE = { x: 336, y: 62 }
const AUTO_MS = 3200

const LABEL: Record<RoomBed["status"], string> = { available: "Bed Available", occupied: "Bed Occupied" }
const DOT: Record<RoomBed["status"], string> = { available: "#34C759", occupied: "#FF9F0A" }

type BedsVisual = Extract<Feature["visual"], { kind: "beds" }>

// "A Stay That Fits", made live: the room picture on white with the design's
// status pill, which glides over whichever bed is picked and says whether
// it's free. The bed not picked fades back behind a white veil.
//
// Until the visitor touches it, the view takes turns between the beds every
// few seconds while it's on screen (never with reduced motion); hovering,
// focusing or tapping a bed takes over for good. Server and first render
// show the design's state: the occupied bed, picked.
//
// Each bed is a toggle button over its part of the picture; the status only
// goes to the live region when the visitor picks a bed, so the automatic
// turns stay silent.
export default function RoomView({ visual }: { visual: BedsVisual }) {
    const { beds, image, top } = visual
    const ref = useRef<HTMLDivElement>(null)
    const designIndex = Math.max(0, beds.findIndex((bed) => bed.status === "occupied"))
    const [picked, setPicked] = useState(designIndex)
    const [auto, setAuto] = useState(true)
    const [announce, setAnnounce] = useState("")

    useEffect(() => {
        const node = ref.current
        if (!node || !auto || beds.length < 2) return
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
        let timer: ReturnType<typeof setInterval> | undefined
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting && !timer) timer = setInterval(() => setPicked((index) => (index + 1) % beds.length), AUTO_MS)
                if (!entry.isIntersecting && timer) {
                    clearInterval(timer)
                    timer = undefined
                }
            },
            { threshold: 0.5 },
        )
        observer.observe(node)
        return () => {
            observer.disconnect()
            if (timer) clearInterval(timer)
        }
    }, [auto, beds.length])

    const pick = (index: number, speak: boolean) => {
        setAuto(false)
        setPicked(index)
        if (speak) setAnnounce(`Bed ${index + 1}: ${beds[index].status}`)
    }

    const bed = beds[picked]
    const centre = bed.x + bed.width / 2
    const pillLeft = Math.min(Math.max(centre - PILL_W / 2, PILL_INSET), CARD - PILL_INSET - PILL_W)
    const sleeping = bed.status === "occupied"

    return (
        <div ref={ref} role="group" aria-label={`${image.alt}. Pick a bed to see whether it’s free.`} className="absolute inset-0 select-none">
            <div className="pf-settle absolute inset-x-0" style={{ top: c(top), height: c(image.height) }}>
                <Image src={image.src} alt="" fill quality={90} sizes="(min-width: 1280px) 580px, (min-width: 768px) 46vw, 100vw" className="object-cover" />
            </div>

            {/* The bed not picked fades back. The veil is the card's own white,
                so its edges vanish into the background around the beds. */}
            {beds.map((other, index) => (
                <div
                    key={other.id}
                    aria-hidden
                    className={cn(
                        "absolute bg-[#fefefe] [mask-image:linear-gradient(90deg,transparent,#000_4%,#000_96%,transparent),linear-gradient(180deg,#000_85%,transparent)] [mask-composite:intersect] transition-opacity duration-700 ease-(--ease-pf)",
                        index === picked ? "opacity-0" : "opacity-65",
                    )}
                    style={{ left: c(other.x - 10), top: c(top + BED_TOP), width: c(other.width + 20), height: c(BED_BOTTOM - BED_TOP + 12) }}
                />
            ))}

            {/* The sleeper's "z"s, only while the occupied bed is the one shown. */}
            <div
                aria-hidden
                className={cn("absolute font-medium text-[#8e8e93] transition-opacity duration-500", sleeping ? "opacity-100" : "opacity-0")}
                style={{ left: c(SNOOZE.x), top: c(top + SNOOZE.y), fontSize: c(15) }}
            >
                {[0, 1, 2].map((z) => (
                    <span key={z} className="pf-snooze absolute" style={{ ["--z" as string]: z, left: `${z * 0.5}em`, top: `${-z * 0.6}em`, fontSize: `${1 - z * 0.15}em` } as CSSProperties}>
                        z
                    </span>
                ))}
            </div>

            <div
                aria-hidden
                className="absolute top-0 left-0 transition-transform duration-700 ease-(--ease-pf) motion-reduce:transition-none"
                style={{ transform: `translate(${c(pillLeft)}, ${c(PILL_TOP)})` }}
            >
                <div
                    className="relative flex items-center justify-center rounded-full border border-[#d1d1d6] bg-white text-black shadow-[0_8px_24px_-12px_rgb(0_0_0/0.25)]"
                    style={{ width: c(PILL_W), height: c(PILL_H), gap: c(10), fontSize: c(19) }}
                >
                    <span className="rounded-full transition-colors duration-500" style={{ width: c(8), height: c(8), backgroundColor: DOT[bed.status] }} />
                    {/* Both labels stacked; the picked one rolls into view. */}
                    <span className="relative overflow-hidden leading-[1.3]" style={{ height: "1.3em" }}>
                        <span className={cn("flex flex-col transition-transform duration-500 ease-(--ease-pf)", bed.status === "available" ? "-translate-y-1/2" : "translate-y-0")}>
                            <span>{LABEL.occupied}</span>
                            <span>{LABEL.available}</span>
                        </span>
                    </span>
                    {/* Pointer down to the bed, which may sit off the pill's centre
                        when the pill is held inside the card. */}
                    <span
                        className="absolute -translate-x-1/2 rotate-45 border-r border-b border-[#d1d1d6] bg-white transition-[left] duration-700 ease-(--ease-pf) motion-reduce:transition-none"
                        style={{ left: c(centre - pillLeft), bottom: c(-6), width: c(11), height: c(11) }}
                    />
                </div>
            </div>

            {beds.map((other, index) => (
                <button
                    key={other.id}
                    type="button"
                    aria-pressed={index === picked}
                    aria-label={`Bed ${index + 1}: ${other.status}`}
                    onPointerEnter={(event) => event.pointerType === "mouse" && pick(index, false)}
                    onFocus={() => pick(index, true)}
                    onClick={() => pick(index, true)}
                    className="absolute rounded-[3cqw] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pf-blue"
                    style={{ left: c(Math.max(other.x, 4)), top: c(top + BED_TOP), width: c(other.width - Math.max(4 - other.x, 0)), height: c(BED_BOTTOM - BED_TOP) }}
                />
            ))}

            <p aria-live="polite" className="sr-only">
                {announce}
            </p>
        </div>
    )
}
