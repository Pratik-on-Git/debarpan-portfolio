"use client"

import { useEffect, useRef, useState, type CSSProperties } from "react"
import Image from "next/image"
import type { ImageAsset } from "@/lib/content/designer"
import { revealDelay } from "@/lib/motion"

// Design px → cqw of the 580px feature card, so the widget scales with it.
const c = (px: number) => `${(px / 5.8).toFixed(3)}cqw`

const DAY = 86_400
const MONTH = (DAY * 365.25) / 12
const pad = (value: number) => String(value).padStart(2, "0")

// 23 bars, 18.2px apart: years 01–06 used (brown → orange), the current
// position in white, the end of membership in #FF5100, the rest grey.
const mix = (from: number[], to: number[], t: number) => `rgb(${from.map((value, index) => Math.round(value + (to[index] - value) * t)).join(",")})`
const BAR_COLOURS = Array.from({ length: 23 }, (_, index) => {
    if (index === 4) return "#fff"
    if (index === 12) return "#ff5100"
    if (index < 12) return mix([0x97, 0x54, 0x35], [0xed, 0x79, 0x30], index / 12)
    return mix([0x9f, 0x9f, 0x9f], [0x66, 0x66, 0x66], (index - 13) / 9)
})
// Year labels under every other bar; 07 is the orange marker instead.
const LABELS: [string, string][] = [
    ["01", "#744027"],
    ["02", "#884a29"],
    ["03", "#fff"],
    ["04", "#ae5b2b"],
    ["05", "#c3662d"],
    ["06", "#d66f2f"],
    ["07", ""],
    ["08", "#979797"],
    ["09", "#8c8c8c"],
    ["10", "#7f7f7f"],
    ["11", "#747474"],
    ["12", "#676767"],
]

type CountdownWidgetProps = { days: number; avatar: ImageAsset; label: string }

// "The Countdown" from the design, made live: a glass widget over the photo
// counting a member's time left (days : hours : minutes : seconds) with the
// years-left line and the life-span bars underneath. Positions are the
// design's, in cqw of the card.
//
// Server and first render show the design's value (no clock read on the
// server); once on screen it ticks every second, and pauses while off
// screen. The bars rise one after another as the widget reveals. The whole
// widget is one image to assistive tech (a ticking live region would be
// noise).
//
// The panel is the design's: 70% black with a #272727 hairline, over the
// clean photo (countdown-photo.webp), so the hands show through it dimmed.
export default function CountdownWidget({ days, avatar, label }: CountdownWidgetProps) {
    const ref = useRef<HTMLDivElement>(null)
    const [left, setLeft] = useState(days * DAY)

    useEffect(() => {
        const node = ref.current
        if (!node) return
        let timer: ReturnType<typeof setInterval> | undefined
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting && !timer) timer = setInterval(() => setLeft((value) => Math.max(0, value - 1)), 1000)
            if (!entry.isIntersecting && timer) {
                clearInterval(timer)
                timer = undefined
            }
        })
        observer.observe(node)
        return () => {
            observer.disconnect()
            if (timer) clearInterval(timer)
        }
    }, [])

    const d = Math.floor(left / DAY)
    const h = Math.floor((left % DAY) / 3600)
    const m = Math.floor((left % 3600) / 60)
    const s = left % 60
    const months = Math.round(left / MONTH)

    return (
        <div
            ref={ref}
            role="img"
            aria-label={`${label}: ${days} days, about ${Math.round(days / 365.25)} years`}
            data-reveal="up"
            className="absolute border-[length:0.75px] border-[#272727] bg-black/70"
            style={{ ...revealDelay(260), left: c(218), top: c(303.48), width: c(463.44), height: c(209.15), padding: c(23.43), borderRadius: c(45.11) }}
        >
            <div aria-hidden className="relative" style={{ width: c(416.58), height: c(162.29) }}>
                {/* The avatar's corner is concentric with the panel's: its radius
                    less the padding and hairline (the design's 13px left a fat
                    gap at the corner). */}
                <div className="absolute top-0 left-0 overflow-hidden bg-pf-photo" style={{ width: c(69), height: c(69), borderRadius: c(45.11 - 23.43 - 0.75) }}>
                    <Image src={avatar.src} alt="" fill sizes="(min-width: 1280px) 69px, 12vw" className="object-cover" />
                </div>
                <p className="absolute leading-none text-white tabular-nums" style={{ left: c(84.62), top: c(14.5), fontSize: c(18.8) }}>
                    {d} : {pad(h)} : {pad(m)} : {pad(s)}
                </p>
                <p className="absolute leading-none text-[#8e8e93] tabular-nums" style={{ left: c(84.62), top: c(38.4), fontSize: c(15.04) }}>
                    {pad(Math.floor(months / 12))} Years {pad(months % 12)} Months
                </p>

                {BAR_COLOURS.map((colour, index) => (
                    <span
                        key={index}
                        className="pf-bar absolute rounded-full"
                        style={
                            {
                                ["--bar" as string]: index,
                                left: c(3.4 + index * 18.215),
                                top: c(100.95),
                                width: c(9.06),
                                height: c(34.52),
                                backgroundColor: colour,
                            } as CSSProperties
                        }
                    />
                ))}

                {LABELS.map(([year, colour], index) => {
                    const centre = 7.93 + index * 36.43
                    if (!colour) {
                        return (
                            <span key={year}>
                                <span className="absolute rounded-full bg-[#ff5100]" style={{ left: c(224.54), top: c(142.24), width: c(3.93), height: c(3.93) }} />
                                <span
                                    className="absolute -translate-x-1/2 bg-[#ff5100] [clip-path:polygon(50%_0,100%_100%,0_100%)]"
                                    style={{ left: c(centre), top: c(152.7), width: c(16.2), height: c(9) }}
                                />
                            </span>
                        )
                    }
                    return (
                        <span
                            key={year}
                            className="absolute -translate-x-1/2 leading-none font-medium tabular-nums"
                            style={{ left: c(centre), top: c(150.6), fontSize: c(13.8), color: colour }}
                        >
                            {year}
                        </span>
                    )
                })}
            </div>
        </div>
    )
}
