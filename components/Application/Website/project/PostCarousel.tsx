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
                        <InstagramWordmark style={{ width: u(113), height: u(26) }} />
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

// The feed's "Instagram" wordmark, the design's own 113 × 26 vector (the
// script can't be set in Geist). Painted in currentColor, i.e. the screen's
// white.
function InstagramWordmark({ style }: { style: CSSProperties }) {
    return (
        <svg viewBox="0 0 113 26" fill="currentColor" aria-hidden style={style}>
            <path d="M49.5481 5.12034L49.4933 6.47578C48.4117 5.53109 47.3301 5.0245 45.9473 4.86021C43.5102 4.57269 41.2101 5.68169 39.9642 7.84491C38.4992 10.3915 38.5677 13.6774 40.238 16.1007C42.4149 19.2634 46.7825 19.6331 49.4796 16.9222L49.5481 18.4283H52.2316V5.12034H49.5481ZM49.0963 13.9786C48.4939 15.4025 47.2343 16.265 45.8788 16.3609C44.4002 16.4704 43.031 15.7722 42.278 14.4578C41.3881 12.897 41.3607 10.9802 42.1274 9.36464C42.7709 8.0092 44.1127 7.20141 45.5229 7.18772C46.9468 7.16034 48.2885 7.95444 48.9731 9.29618C49.7124 10.7338 49.7535 12.4589 49.0963 13.9923V13.9786Z" />
            <path d="M36.1313 16.2242C35.5289 16.1009 34.9675 15.6354 34.9675 14.9372V7.5302H38.0754V5.12054H34.9675V1.17745L32.284 1.73879V5.10685H29.5458V7.5302L32.284 7.5439V15.3753C32.3114 16.8677 33.3656 18.0999 34.7758 18.4285C36.2408 18.7707 37.7058 18.538 38.938 17.7439L37.9111 15.745C37.2129 16.1009 36.7748 16.2105 36.1313 16.1968V16.2242ZM0 0.629804V18.4285L2.84779 18.4011L2.83409 0L0 0.629804ZM24.9044 5.01101H21.9745C20.9203 8.7898 19.647 12.4864 17.8534 16.0188C17.7713 16.1831 17.4427 16.3885 17.2784 16.4158C17.1141 16.4295 16.854 16.2515 16.7034 16.0736V10.3917C16.6623 7.3796 15.1836 4.98363 12.0894 4.84671C10.378 4.76457 8.89933 5.47651 7.98201 6.94148V5.10685H5.29852V18.4148H7.96832V10.4464C7.98201 9.59759 8.3243 8.7898 8.84456 8.16C9.85772 6.9141 11.7608 6.65396 12.9793 7.74927C13.6091 8.31061 13.9788 9.269 13.9788 10.1452L14.0199 16.142C14.0199 17.5933 15.0878 18.5106 16.4569 18.6338C17.9766 18.7707 19.3321 18.2368 20.0577 16.8129C21.4953 13.9788 22.6043 11.0078 23.4942 7.95464C25.014 10.6655 28.6832 12.7466 27.3415 15.3342C26.6021 16.7444 24.0693 16.7992 22.5632 15.4848L21.4816 17.6754C24.2336 19.4416 28.56 18.9624 29.8333 16.0462C30.4494 14.636 30.3262 13.2121 29.6553 11.9525C28.3409 9.50175 25.7396 7.91356 24.9044 4.99732V5.01101ZM88.8701 5.12054L88.8427 6.53074C87.72 5.47651 86.4467 4.95624 84.9817 4.84671C82.5858 4.66873 80.4089 5.83248 79.2177 7.94094C77.9855 10.1315 77.9444 12.7466 78.9165 15.0467C77.9992 16.1283 76.6164 16.6486 75.2472 16.2515C73.4674 15.7176 73.3168 13.3764 74.0013 11.5281C74.6174 9.8851 75.7127 8.55705 77.0271 7.46174L75.836 5.13423H68.9219V7.5439H73.796C71.8792 9.77557 70.5374 12.596 71.2357 15.4848C71.6054 16.7718 72.4405 17.8124 73.7001 18.3189C75.9455 19.2226 78.4784 18.6475 80.1213 16.8403C82.4762 19.3732 86.4878 19.3868 88.8564 16.8403V18.4285H91.5399V5.13423H88.8701V5.12054ZM88.3224 14.1705C87.6378 15.6081 86.2687 16.3748 84.8038 16.3611C83.3525 16.3474 82.0518 15.4985 81.4083 14.102C80.7238 12.6097 80.7101 10.8572 81.4357 9.37852C82.1066 7.98201 83.462 7.16054 84.927 7.17423C86.3919 7.18792 87.7337 8.03678 88.3772 9.44698C89.048 10.9256 89.0617 12.6644 88.3361 14.1842L88.3224 14.1705ZM64.6913 6.51705C63.1579 5.06578 61.1452 4.50443 58.9272 4.99732C54.683 5.94201 52.8346 11.4185 54.9979 15.4575C55.9289 17.1826 57.476 18.2642 59.3654 18.6612C58.1331 19.3458 57.3801 20.3315 57.3801 21.5775C57.3801 22.7549 57.9552 23.905 59.1326 24.48C60.9125 25.3426 63.1852 25.3152 64.9788 24.2062C66.4574 23.2889 67.3474 21.6048 67.3611 19.8523L67.4021 5.13423H64.7323L64.705 6.53074L64.6913 6.51705ZM64.6639 20.1673C64.6365 21.8787 63.0483 23.015 61.3369 22.6728C60.7345 22.5495 60.2416 22.1799 60.0636 21.7691C59.4749 20.4137 60.7482 19.1952 62.2405 18.4969C63.1715 18.0588 63.9383 17.5659 64.7187 16.895L64.6639 20.1673ZM64.2532 14.0199C63.637 15.4301 62.3638 16.2789 60.9946 16.3611C59.5023 16.4569 58.0921 15.7039 57.3801 14.3485C56.5997 12.8698 56.545 11.1036 57.1885 9.5702C57.7772 8.17369 59.0094 7.28376 60.4196 7.18792C61.9119 7.07839 63.3221 7.80403 64.0752 9.17315C64.8693 10.6518 64.9377 12.4317 64.2395 14.0199H64.2532ZM112.775 9.29638C112.775 7.79034 112.036 6.31168 110.776 5.53128C108.722 4.2443 105.423 4.68242 104.067 7.05101C103.314 5.62711 101.863 4.8741 100.234 4.84671C98.7278 4.81933 97.4134 5.39437 96.6056 6.68135L96.5646 5.12054H93.8948V18.4285H96.5646V9.91249C96.5646 8.83088 97.208 7.87248 98.0021 7.46174C98.9879 6.94148 100.152 6.92779 101.001 7.61235C101.617 8.10524 101.973 8.96778 101.973 9.78926V18.4285H104.656L104.683 9.80296C104.683 8.70766 105.423 7.80403 106.148 7.42067C107.093 6.92779 108.175 6.95517 109.01 7.5439C109.653 7.99571 110.092 8.83088 110.092 9.66605V18.4285H112.802L112.761 9.29638H112.775Z" />
        </svg>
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
