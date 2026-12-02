"use client"

import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import Image from "next/image"
import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react"
import LiveClock from "@/components/Application/Website/LiveClock"
import { DESIGNER_CONTENT } from "@/lib/content/designer"
import type { ImageAsset } from "@/lib/content/designer"
import type { PostAccount } from "@/lib/content/projects"
import { cn } from "@/lib/utils"

// One design px of the 1180 × 910 Figma card ("Touchpoints spotted."). The
// whole scene is laid out in it, so it scales as one piece: from `md` the
// card shows all 1180 of it; phones see the middle 460 (the phone and a
// sliver of each neighbour), so the phone stays big enough to read and tap.
const u = (px: number) => `calc(var(--u) * ${px})`

// The design's geometry, in design px of the card.
const STEP = 381.5 // one post to the next (354 wide + the 27px gap)
const POST = { x: 413.7, y: 253.5, w: 354.2, h: 442.8 }
const PHONE = { x: 398.3, y: 57.4, w: 384.4, h: 795.2, r: 67.2 }
const SCREEN = { x: 413.7, y: 70.4, w: 354, h: 769.4, r: 54.8 }

const SWIPE_PX = 40

// "Key Designs" for a social campaign (Gridline Film Festival): the
// campaign's feed posts in a row. The current one sits inside a phone, as
// the account's latest post on its feed (status bar, wordmark, account row
// above; the pager over the foot of the screen); the previous and next ones
// wait either side of it and dissolve into the card towards its edges.
//
// - Changing post slides the whole row one step: the next post glides in
//   under the phone's bezel and onto its screen, the current one slides out
//   to wait beside it.
// - Buttons, dots, ← / → (on the card or the pager), a horizontal swipe, or a
//   click on a waiting neighbour. No autoplay; the ends don't wrap and the
//   arrow at an end dims, like the home gallery's pager.
// - Only the post on the screen is exposed to assistive tech; a polite live
//   region says which post it is.
//
// The phone, its screen and the pager are materials — the same in both
// themes; the card itself is the page's canvas, so the side posts fade into
// white on the light page.
export default function PostCarousel({ items, account, start = 0, projectName }: { items: ImageAsset[]; account: PostAccount; start?: number; projectName: string }) {
    const [index, setIndex] = useState(() => Math.min(Math.max(0, start), Math.max(0, items.length - 1)))
    const pointerStart = useRef<{ x: number; y: number } | null>(null)
    if (!items.length) return null

    const many = items.length > 1
    const go = (next: number) => setIndex(Math.min(items.length - 1, Math.max(0, next)))

    const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
        if (!many) return
        if (event.key === "ArrowRight") go(index + 1)
        if (event.key === "ArrowLeft") go(index - 1)
    }
    const onPointerDown = (event: PointerEvent) => {
        pointerStart.current = { x: event.clientX, y: event.clientY }
    }
    const onPointerUp = (event: PointerEvent) => {
        const from = pointerStart.current
        pointerStart.current = null
        if (!from || !many) return
        const dx = event.clientX - from.x
        // Mostly-horizontal drags only, so scrolling the page never flips posts.
        if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(event.clientY - from.y) * 1.5) go(index + (dx < 0 ? 1 : -1))
    }

    return (
        <section
            aria-roledescription="carousel"
            aria-label={`${projectName} campaign posts`}
            onKeyDown={onKeyDown}
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
            className="pf-smooth @container relative aspect-460/910 touch-pan-y overflow-clip rounded-[28px] bg-pf-canvas select-none sm:rounded-[50px] md:aspect-1180/910"
        >
            <p aria-live="polite" className="sr-only">
                Post {index + 1} of {items.length}
            </p>

            {/* The 1180-wide scene, centred: phones only see its middle. */}
            <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 [--u:calc(100cqw/460)] md:[--u:calc(100cqw/1180)]" style={{ width: u(1180) }}>
                {/* Phone body: the titanium rim and the black glass. Under the posts. */}
                <div
                    aria-hidden
                    className="absolute bg-[linear-gradient(180deg,#353b57_0%,#878da5_45%,#3d425a_100%)] shadow-[0_40px_80px_-20px_rgb(0_0_0/0.55)]"
                    style={{ left: u(PHONE.x), top: u(PHONE.y), width: u(PHONE.w), height: u(PHONE.h), borderRadius: u(PHONE.r), padding: u(4.5) }}
                >
                    <div className="h-full w-full bg-black" style={{ borderRadius: u(PHONE.r - 4.5) }} />
                    <SideButtons />
                </div>

                {/* The row of posts. */}
                <ul className="absolute inset-0">
                    {items.map((item, position) => {
                        const offset = position - index
                        const current = offset === 0
                        const near = Math.abs(offset) === 1
                        return (
                            <li
                                key={item.src}
                                aria-hidden={!current}
                                onClick={near ? () => go(position) : undefined}
                                className={cn(
                                    "absolute overflow-hidden transition-[translate,opacity] duration-[900ms] ease-(--ease-pf) motion-reduce:transition-none",
                                    near && "cursor-pointer",
                                    Math.abs(offset) > 2 && "opacity-0"
                                )}
                                style={{ left: u(POST.x), top: u(POST.y), width: u(POST.w), height: u(POST.h), translate: `${u(offset * STEP)} 0` }}
                            >
                                <Image
                                    src={item.src}
                                    alt={current ? item.alt : ""}
                                    fill
                                    draggable={false}
                                    sizes="(min-width: 1280px) 354px, (min-width: 768px) 30vw, 77vw"
                                    className="object-cover"
                                />
                            </li>
                        )
                    })}
                </ul>

                {/* The card's edges: the waiting posts dissolve into the canvas
                    from the phone outwards (the design's two 398px fades). */}
                <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 bg-[linear-gradient(270deg,transparent_0%,var(--color-pf-canvas)_100%)]" style={{ width: u(PHONE.x) }} />
                <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 bg-[linear-gradient(90deg,transparent_0%,var(--color-pf-canvas)_100%)]" style={{ width: u(1180 - PHONE.x - PHONE.w) }} />

                {/* Bezel over the posts, so a post sliding in passes under it onto the
                    screen: the black spread round the screen's rounded rectangle, then
                    the rim again on top. */}
                <div
                    aria-hidden
                    className="pointer-events-none absolute"
                    style={{ left: u(SCREEN.x), top: u(SCREEN.y), width: u(SCREEN.w), height: u(SCREEN.h), borderRadius: u(SCREEN.r), boxShadow: `0 0 0 ${u(11)} #000` }}
                />
                <div
                    aria-hidden
                    className="pointer-events-none absolute"
                    style={{
                        left: u(PHONE.x),
                        top: u(PHONE.y),
                        width: u(PHONE.w),
                        height: u(PHONE.h),
                        borderRadius: u(PHONE.r),
                        border: `${u(4.5)} solid transparent`,
                        background: "linear-gradient(180deg,#353b57 0%,#878da5 45%,#3d425a 100%) border-box",
                        // Only the border ring shows: the padding box is cut out of it.
                        mask: "linear-gradient(#000 0 0) padding-box, linear-gradient(#000 0 0) border-box",
                        maskComposite: "exclude",
                    }}
                />

                {/* What the phone shows round the post. */}
                <div aria-hidden className="pointer-events-none absolute text-white" style={{ left: u(SCREEN.x), top: u(SCREEN.y), width: u(SCREEN.w), height: u(SCREEN.h) }}>
                    <StatusBar />
                    <div className="absolute left-1/2 flex -translate-x-1/2 items-center" style={{ top: u(59), gap: u(3) }}>
                        <span className="font-semibold tracking-[-0.03em]" style={{ fontSize: u(24), lineHeight: 1 }}>
                            Instagram
                        </span>
                        <ChevronDownIcon strokeWidth={2.5} style={{ width: u(12), height: u(12) }} />
                    </div>
                    <AccountRow account={account} />
                </div>

                {/* The pager, over the foot of the screen (the design's 268px row). */}
                {many && (
                    <div className="absolute flex -translate-x-1/2 items-center" style={{ left: u(SCREEN.x + SCREEN.w / 2), top: u(746.5), gap: u(11) }}>
                        <PagerButton label="Previous post" disabled={index === 0} onClick={() => go(index - 1)}>
                            <ChevronLeftIcon strokeWidth={2.5} className="transition-transform duration-300 ease-(--ease-pf) group-enabled:group-hover:-translate-x-0.5" style={{ width: u(18), height: u(18) }} />
                        </PagerButton>
                        <div className="flex items-center rounded-full bg-[#131313] backdrop-blur-[2px]" style={{ height: u(54), gap: u(8), paddingInline: u(20) }}>
                            {items.map((item, dot) => (
                                <button
                                    key={item.src}
                                    type="button"
                                    onClick={() => go(dot)}
                                    aria-label={`Show post ${dot + 1} of ${items.length}`}
                                    aria-current={dot === index ? "true" : undefined}
                                    className={cn(
                                        "rounded-full transition-[width,background-color] duration-500 ease-(--ease-pf) focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pf-lilac",
                                        dot === index ? "bg-[#d6d6d6]" : "bg-[#4d4d4d] hover:bg-[#7a7a7a]"
                                    )}
                                    style={{ width: u(dot === index ? 50 : 8), height: u(8) }}
                                />
                            ))}
                        </div>
                        <PagerButton label="Next post" disabled={index === items.length - 1} onClick={() => go(index + 1)}>
                            <ChevronRightIcon strokeWidth={2.5} className="transition-transform duration-300 ease-(--ease-pf) group-enabled:group-hover:translate-x-0.5" style={{ width: u(18), height: u(18) }} />
                        </PagerButton>
                    </div>
                )}
            </div>

            {/* Phones only see a sliver of each neighbour, inside the scene's own
                fades' darkest end: fade them at the card's edge instead. */}
            <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-[8%] bg-[linear-gradient(90deg,var(--color-pf-canvas)_0%,transparent_100%)] md:hidden" />
            <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-[8%] bg-[linear-gradient(270deg,var(--color-pf-canvas)_0%,transparent_100%)] md:hidden" />
        </section>
    )
}

// The design's pager buttons: white with a black chevron, or #131313 with a
// dim one at an end.
function PagerButton({ label, disabled, onClick, children }: { label: string; disabled: boolean; onClick: () => void; children: ReactNode }) {
    return (
        <button
            type="button"
            aria-label={label}
            disabled={disabled}
            onClick={onClick}
            className="group flex items-center justify-center rounded-full bg-white text-black backdrop-blur-[2px] transition-[background-color,color,scale] duration-300 ease-(--ease-pf) hover:bg-[#e8e8ed] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pf-lilac active:scale-95 disabled:cursor-default disabled:bg-[#131313] disabled:text-[#4d4d4d] disabled:active:scale-100"
            style={{ width: u(54), height: u(54) }}
        >
            {children}
        </button>
    )
}

// Status bar: the live time on the left, signal, Wi-Fi and battery on the
// right, the Dynamic Island between them. Design px of the screen.
function StatusBar() {
    const bar = (left: number, top: number, height: number): CSSProperties => ({ left: u(left), top: u(top), width: u(3.43), height: u(height), borderRadius: u(1.03) })
    return (
        <>
            <span className="absolute font-semibold tracking-[-0.03em]" style={{ left: u(41.5), top: u(20), fontSize: u(16), lineHeight: 1 }}>
                <LiveClock format="status" fallback="9:41" timeZone={DESIGNER_CONTENT.clock.timeZone} className="tabular-nums" />
            </span>
            <span className="absolute rounded-full bg-black" style={{ left: u(121.5), top: u(11.6), width: u(110.5), height: u(32.7) }} />
            {/* Signal: two bars lit, two dim, as designed. */}
            <span className="absolute bg-white" style={bar(253, 29, 4.69)} />
            <span className="absolute bg-white" style={bar(258.2, 27.2, 6.53)} />
            <span className="absolute bg-[#292b2d]" style={bar(263.7, 24.6, 9.19)} />
            <span className="absolute bg-[#292b2d]" style={bar(268.8, 22.1, 11.67)} />
            <svg viewBox="0 0 16 12" className="absolute fill-white" style={{ left: u(277.8), top: u(21.3), width: u(19.6) }}>
                <path d="M8 2.2c2.3 0 4.4.9 6 2.4l1.3-1.3C13.4 1.4 10.8.3 8 .3S2.6 1.4.7 3.3L2 4.6c1.6-1.5 3.7-2.4 6-2.4zm0 3.6c1.3 0 2.5.5 3.4 1.3l1.3-1.3C11.5 4.7 9.8 4 8 4s-3.5.7-4.7 1.8l1.3 1.3c.9-.8 2.1-1.3 3.4-1.3zM8 9.4l1.9-1.9C9.4 7.1 8.7 6.9 8 6.9s-1.4.2-1.9.6L8 9.4z" />
            </svg>
            <span className="absolute border-solid border-[#5e5f61]" style={{ left: u(303), top: u(21.9), width: u(21.9), height: u(12), borderWidth: u(0.69), borderRadius: u(2.74) }}>
                <span className="absolute bg-white" style={{ left: u(1.05), top: u(0.65), width: u(11.85), height: u(9.31), borderRadius: u(1.37) }} />
            </span>
            <span className="absolute rounded-full bg-[#5e5f61]" style={{ left: u(324.4), top: u(26.2), width: u(3.4), height: u(3.4), clipPath: "inset(0 0 0 50%)" }} />
        </>
    )
}

// The post's account row: red "GLFF" avatar, name and age, and the design's
// two-line menu glyph on the right.
function AccountRow({ account }: { account: PostAccount }) {
    return (
        <>
            <div className="absolute flex items-center" style={{ left: u(8.35), top: u(129.8), gap: u(11) }}>
                <span className="flex shrink-0 items-center justify-center rounded-full bg-[#ff0000] font-bold tracking-[-0.04em]" style={{ width: u(43.9), height: u(43.9), fontSize: u(11) }}>
                    {account.avatar}
                </span>
                <span className="flex flex-col" style={{ gap: u(4) }}>
                    <span className="font-medium tracking-[-0.015em]" style={{ fontSize: u(12.34), lineHeight: 1.2 }}>
                        {account.name}
                    </span>
                    <span className="tracking-[-0.015em] text-white/90" style={{ fontSize: u(10.97), lineHeight: 1.2 }}>
                        {account.posted}
                    </span>
                </span>
            </div>
            <span className="absolute bg-white" style={{ left: u(326.4), top: u(147.4), width: u(20.17), height: u(1.78), borderRadius: u(1) }} />
            <span className="absolute bg-white" style={{ left: u(326.4), top: u(154.3), width: u(12.55), height: u(1.78), borderRadius: u(1) }} />
        </>
    )
}

// The phone's side keys (action, volume up/down on the left, power on the
// right), just proud of the rim.
function SideButtons() {
    const key = (side: "left" | "right", top: number, height: number): CSSProperties => ({
        [side]: u(-2.6),
        top: u(top),
        width: u(3),
        height: u(height),
        borderRadius: u(1.5),
    })
    return (
        <>
            <span className="absolute bg-[#4a4f6a]" style={key("left", 150, 30)} />
            <span className="absolute bg-[#4a4f6a]" style={key("left", 205, 56)} />
            <span className="absolute bg-[#4a4f6a]" style={key("left", 275, 56)} />
            <span className="absolute bg-[#4a4f6a]" style={key("right", 225, 88)} />
        </>
    )
}
