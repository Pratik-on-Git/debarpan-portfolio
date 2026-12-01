"use client"

import { useEffect, useRef, useState, type CSSProperties } from "react"
import Image from "next/image"
import type { Feature } from "@/lib/content/projects"
import { cn } from "@/lib/utils"

// Design px → cqw of the 580px feature card, so the whole view scales as one.
const c = (px: number) => `${(px / 5.8).toFixed(3)}cqw`

// The design's rows: 931 × 169 at x 65, 182px apart from y 52, 20px padding
// (40 on the right), 40px radius, a 1.67px #E0E0E0 hairline and a 100px
// soft shadow; 125px icon, 26.7px gap, 26.7px Medium label; the
// "Browse homes" pill (201 × 57, #F2F2F2) at the far end, off the card.
const ROW = { left: 65, top: 52, step: 182.12, width: 931.22, height: 168.76, radius: 40.1, pad: 20.05, padEnd: 40.1 }
const ICON = 125.31
// How far the active row glides left: enough to bring more of its label
// into view while its icon stays whole on the card.
const SHIFT = 48
const AUTO_MS = 2800

type ShortcutsVisual = Extract<Feature["visual"], { kind: "shortcuts" }>

// "User Analysed Features", made live: the design's three browsing
// shortcuts, with one at a time picked out as the recommendation. The
// picked row lifts, glides left and its 3D icon plays its own move (the
// washer runs a spin cycle, the chef's hat bobs, the key turns).
//
// Until the visitor touches it, the pick moves down the list every few
// seconds while the card is on screen (never with reduced motion);
// hovering, focusing or tapping a row takes over for good. Server and first
// render have the first row picked. The rows slide in one after another as
// the card reveals (CSS: .pf-shortcut-in / .pf-shortcut-icon).
export default function ShortcutsView({ visual }: { visual: ShortcutsVisual }) {
    const { items, label, cta } = visual
    const ref = useRef<HTMLDivElement>(null)
    const [picked, setPicked] = useState(0)
    const [auto, setAuto] = useState(true)

    useEffect(() => {
        const node = ref.current
        if (!node || !auto || items.length < 2) return
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
        let timer: ReturnType<typeof setInterval> | undefined
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting && !timer) timer = setInterval(() => setPicked((index) => (index + 1) % items.length), AUTO_MS)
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
    }, [auto, items.length])

    const pick = (index: number) => {
        setAuto(false)
        setPicked(index)
    }

    return (
        <div ref={ref} role="group" aria-label={label} className="absolute inset-0 select-none">
            {items.map((item, index) => {
                const active = index === picked
                return (
                    <div
                        key={item.id}
                        className="pf-shortcut-in absolute"
                        style={{ ["--i" as string]: index, left: c(ROW.left), top: c(ROW.top + index * ROW.step), width: c(ROW.width), height: c(ROW.height) } as CSSProperties}
                    >
                        <button
                            type="button"
                            aria-pressed={active}
                            data-active={active ? "" : undefined}
                            onPointerEnter={(event) => event.pointerType === "mouse" && pick(index)}
                            onFocus={() => pick(index)}
                            onClick={() => pick(index)}
                            className={cn(
                                "flex size-full items-center justify-between bg-white text-left text-black outline-none",
                                "border-solid border-[#E0E0E0] transition-[translate,scale,box-shadow,border-color] duration-700 ease-(--ease-pf) motion-reduce:transition-none",
                                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pf-blue",
                                active ? "scale-[1.015] border-[#D2D2D7]" : "",
                            )}
                            style={{
                                translate: active ? `${c(-SHIFT)} 0` : "0 0",
                                borderWidth: c(1.67),
                                borderRadius: c(ROW.radius),
                                padding: `${c(ROW.pad)} ${c(ROW.padEnd)} ${c(ROW.pad)} ${c(ROW.pad)}`,
                                boxShadow: active
                                    ? `0 ${c(22)} ${c(60)} ${c(-14)} rgb(0 0 0 / 0.22), 0 0 ${c(100)} rgb(0 0 0 / 0.1)`
                                    : `0 0 0 0 rgb(0 0 0 / 0), 0 0 ${c(100)} rgb(0 0 0 / 0.1)`,
                            }}
                        >
                            <span className="flex items-center" style={{ gap: c(26.73) }}>
                                <span className="pf-shortcut-icon relative shrink-0" style={{ width: c(ICON), height: c(ICON) }}>
                                    <span className={cn("absolute inset-0 transition-[scale] duration-700 ease-(--ease-pf)", `pf-motion-${item.motion}`, active ? "scale-105" : "scale-100")}>
                                        <Image src={item.icon.src} alt="" fill quality={90} sizes="(min-width: 1280px) 125px, 22vw" className="object-contain" />
                                    </span>
                                </span>
                                <span className="font-medium whitespace-nowrap [text-box:trim-both_cap_alphabetic]" style={{ fontSize: c(26.73), lineHeight: c(35) }}>
                                    {item.label}
                                </span>
                            </span>
                            {/* Off the card's edge, as in the design. */}
                            <span
                                aria-hidden
                                className="flex shrink-0 items-center justify-center bg-[#F2F2F2] font-medium whitespace-nowrap"
                                style={{ width: c(201.1), height: c(57.1), borderRadius: c(53.47), fontSize: c(23.39) }}
                            >
                                {cta}
                            </span>
                        </button>
                    </div>
                )
            })}
        </div>
    )
}
