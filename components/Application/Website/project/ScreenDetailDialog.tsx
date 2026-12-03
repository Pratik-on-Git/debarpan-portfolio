"use client"

import type { CSSProperties } from "react"
import Image from "next/image"
import { Dialog } from "@base-ui/react/dialog"
import type { ImageAsset } from "@/lib/content/designer"
import type { ClanAccount, ClanSheetAnnotation, HatchedAreaAnnotation, KeyScreen, PostCardAnnotation, ScreenNote } from "@/lib/content/projects"
import { cn } from "@/lib/utils"

// The phone render's size in the Figma detail frames ("HOME", "SPACE");
// notes and overlays are placed in these coordinates.
const PHONE_W = 322.33
const PHONE_H = 667
const CAP = "[text-box:trim-both_cap_alphabetic]"

// One key screen's detail panel (Figma "HOME", 1180 × 767 under a 54px
// close button). From `lg` it is the design's composition, placed in cqw of
// the card (design px ÷ 11.8) so it scales as one piece: the whole screen on
// the left, title and text on the right, and two more copies of the screen
// running off the card — the back one under a canvas-coloured fade so the
// text reads — each carrying one note over the part it explains. Below `lg`
// the text would get too small at that scale, so it stacks: title, text, then
// one phone carrying every note.
//
// The card follows the theme (canvas, hairline, ink and subtle text); the
// phone renders and the notes' maroon are materials and stay as designed.
export default function ScreenDetailDialog({
    screen,
    open,
    onOpenChange,
}: {
    screen: KeyScreen | null
    open: boolean
    onOpenChange: (open: boolean) => void
}) {
    const detail = screen?.detail
    const image = detail?.image ?? screen?.image
    const notes = detail?.notes ?? []
    const clanSheet = detail?.clanSheet
    const areaOverlay = detail?.areaOverlay
    const postCard = detail?.postCard
    const hasBackPhone = !postCard
    const hasBackFade = !areaOverlay && !postCard
    const backNote = clanSheet ? notes[0] : notes[1]

    return (
        <Dialog.Root open={open && !!detail && !!image} onOpenChange={onOpenChange}>
            <Dialog.Portal>
                <Dialog.Backdrop
                    className={cn(
                        "fixed inset-0 z-50 bg-pf-canvas/85 backdrop-blur-md",
                        "transition-opacity duration-300 ease-(--ease-pf) data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none"
                    )}
                />
                <Dialog.Popup
                    data-lenis-prevent
                    className={cn(
                        // A container too: the card's own radius is in cqw, and container units
                        // in an element's own styles resolve against an outer container
                        // (without one they fall back to the viewport). The popup is
                        // exactly the card's width.
                        "@container fixed top-1/2 left-1/2 z-50 flex -translate-x-1/2 -translate-y-1/2 flex-col items-end outline-none",
                        // Phones / tablets: a scrolling sheet of the stacked layout.
                        "max-h-[calc(100svh-2rem)] w-[min(560px,calc(100vw-2rem))] overflow-y-auto overscroll-contain [scrollbar-width:none]",
                        // Desktop: the design's frame, as large as fits (1180px at most, and
                        // short enough that card + close button fit the viewport).
                        "lg:max-h-none lg:w-[min(1180px,calc(100vw-4rem),calc((100svh-2rem-54px)*1180/767))] lg:overflow-visible",
                        "transition-[opacity,scale] duration-500 ease-(--ease-pf) data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-ending-style:duration-200 data-starting-style:scale-[0.94] data-starting-style:opacity-0 motion-reduce:transition-none"
                    )}
                >
                    <Dialog.Close
                        className={cn(
                            "sticky top-0 z-10 flex size-11 shrink-0 items-center justify-center rounded-full bg-pf-raised text-pf-ink ring-1 ring-pf-line backdrop-blur-[2px] lg:static lg:size-[54px]",
                            "transition-[scale,background-color] duration-300 ease-(--ease-pf) hover:bg-pf-panel active:scale-[0.94]",
                            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pf-lilac"
                        )}
                    >
                        {/* The design's 12px cross, 2.5px strokes. */}
                        <svg viewBox="0 0 12 12" aria-hidden="true" className="size-3 overflow-visible">
                            <path d="M1 1l10 10M11 1L1 11" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" fill="none" />
                        </svg>
                        <span className="sr-only">Close</span>
                    </Dialog.Close>

                    {detail && image && (
                        // Below lg: padded column (title, text, one phone with every note).
                        // From lg: the design's canvas, everything absolutely placed in cqw.
                        // Paint order follows the design: back copy, its fade, the text,
                        // then the front copy and the whole screen.
                        <div className="@container relative mt-3 flex w-full flex-col gap-4 overflow-clip rounded-[28px] border border-pf-line bg-pf-canvas p-6 sm:p-8 lg:mt-0 lg:block lg:aspect-[1180/767] lg:rounded-[9.153cqw] lg:p-0">
                            {hasBackPhone && (
                                <Phone
                                    image={image}
                                    note={areaOverlay ? undefined : backNote}
                                    areaOverlay={areaOverlay}
                                    className={areaOverlay ? "top-[27.966cqw] left-[68.503cqw]" : "top-[13.051cqw] left-[68.475cqw]"}
                                />
                            )}
                            {/* Fades the top of the back copy so the text sits on the canvas. It
                                starts 4px above the design's 154 so the phone's anti-aliased top
                                edge doesn't peek out as a hairline. */}
                            {hasBackFade && (
                                <div
                                    aria-hidden="true"
                                    className="absolute top-[calc(13.051cqw-4px)] left-[40cqw] hidden h-[calc(33.136cqw+4px)] w-[63.644cqw] bg-linear-to-b from-pf-canvas from-[22.12%] to-transparent lg:block"
                                />
                            )}
                            <Dialog.Title className="text-[28px] leading-[1.04] font-medium tracking-[-0.03em] text-pf-ink lg:absolute lg:top-[8.475cqw] lg:left-[40cqw] lg:text-[length:3.051cqw]">
                                {detail.title}
                            </Dialog.Title>
                            <Dialog.Description className="text-base leading-[1.28] text-pf-subtle lg:absolute lg:top-[13.644cqw] lg:left-[40cqw] lg:w-[55.763cqw] lg:text-[length:1.695cqw] lg:leading-[2.203cqw]">
                                {detail.text}
                            </Dialog.Description>
                            <Phone
                                image={detail.middleImage ?? image}
                                note={clanSheet || areaOverlay || postCard ? undefined : notes[0]}
                                clanSheet={clanSheet}
                                className="top-[27.966cqw] left-[40cqw]"
                            />
                            <Phone
                                image={image}
                                labelled
                                className={cn(
                                    "top-[4.237cqw] left-[4.237cqw]",
                                    detail.connector && "aspect-[281/587] w-[27.041cqw]",
                                    postCard && "aspect-[281/581] w-[27.311cqw]"
                                )}
                            />
                            {postCard && (
                                <div className="@container absolute top-[25.508cqw] left-[60.678cqw] hidden w-[35.085cqw] lg:block">
                                    <PostCardOverlay card={postCard} />
                                </div>
                            )}
                            {detail.connector && <LoopsConnector />}

                            {/* Below lg: the phone carrying notes, plus secondary previews when present. */}
                            <div className="relative mx-auto mt-4 aspect-[322.33/667] w-[min(260px,70%)] lg:hidden">
                                <PhoneImage image={image} labelled />
                                {notes.map((note) => (
                                    <Note key={note.label} note={note} className="text-xs" />
                                ))}
                            </div>
                            {detail.middleImage && (
                                <div className="relative mx-auto mt-2 aspect-[322.33/667] w-[min(260px,70%)] lg:hidden">
                                    <PhoneImage image={detail.middleImage} />
                                </div>
                            )}
                            {postCard && (
                                <div className="@container mx-auto mt-2 w-full max-w-[414px] lg:hidden">
                                    <PostCardOverlay card={postCard} />
                                </div>
                            )}
                            {areaOverlay && (
                                <div className="relative mx-auto mt-2 aspect-[322.33/667] w-[min(260px,70%)] overflow-hidden lg:hidden">
                                    <PhoneImage image={image} />
                                    <HatchedAreaOverlay area={areaOverlay} />
                                </div>
                            )}
                            {clanSheet && (
                                <div className="relative mx-auto mt-2 aspect-[322.33/667] w-[min(260px,70%)] overflow-hidden lg:hidden">
                                    <PhoneImage image={image} className="blur-[2px]" />
                                    <ClanSheetOverlay sheet={clanSheet} />
                                </div>
                            )}
                        </div>
                    )}
                </Dialog.Popup>
            </Dialog.Portal>
        </Dialog.Root>
    )
}

// A copy of the screen at the design's 322.33px (27.316cqw), desktop only,
// placed by `className`, with an optional note or Clan sheet overlay on it.
// Only the whole screen (`labelled`) carries the alt text; the copies repeat
// the same picture, so their images are empty-alt — real text overlays are read.
function Phone({
    image,
    note,
    clanSheet,
    areaOverlay,
    labelled,
    className,
}: {
    image: ImageAsset
    note?: ScreenNote
    clanSheet?: ClanSheetAnnotation
    areaOverlay?: HatchedAreaAnnotation
    labelled?: boolean
    className?: string
}) {
    // Do NOT put @container here: `Note` uses `cqw` sized against the outer
    // 1180px card container; `ClanSheetOverlay` and `HatchedAreaOverlay`
    // establish their own @container.
    return (
        <div className={cn("absolute hidden aspect-[322.33/667] w-[27.316cqw] lg:block", className)}>
            <PhoneImage image={image} labelled={labelled} className={clanSheet ? "blur-[2px]" : undefined} />
            {/* Figma rounds the 128% line height to whole px: 20px here, 26px in the
                description (CSS would keep 20.48 / 25.6 and sit the text ~1.5px high). */}
            {/* The label's box matches the design's (43px into the Moments note in
                both), but Chrome sets Geist's 16px glyphs 1.5px higher in it than
                Figma does (measured against the 2× export), hence the nudge. */}
            {note && <Note note={note} className="text-[length:1.356cqw] leading-[1.695cqw] [&>p]:translate-y-[0.127cqw]" />}
            {clanSheet && <ClanSheetOverlay sheet={clanSheet} />}
            {areaOverlay && <HatchedAreaOverlay area={areaOverlay} />}
        </div>
    )
}

function PhoneImage({ image, labelled, className }: { image: ImageAsset; labelled?: boolean; className?: string }) {
    return (
        <Image
            key={image.src}
            src={image.src}
            alt={labelled ? image.alt : ""}
            width={image.width}
            height={image.height}
            sizes="(min-width: 1024px) 28vw, 260px"
            draggable={false}
            className={cn("h-full w-full object-contain", className)}
        />
    )
}

// Space's middle-phone overlay (Figma "SPACE"): a crisp caption over the
// blurred screen and the "CHANGE CLAN" bottom sheet scaled in design px of
// the 322.33 × 667 phone (`--spacing` = 100cqw / 322.33). Fixed app materials.
function ClanSheetOverlay({ sheet }: { sheet: ClanSheetAnnotation }) {
    const [creator, ...clans] = sheet.accounts
    return (
        <div className="@container absolute inset-0">
            <div style={{ "--spacing": "calc(100cqw / 322.33)" } as CSSProperties} className="absolute inset-0 font-sans antialiased">
            <p className="absolute top-[--spacing(179)] left-[--spacing(28)] w-[--spacing(191)] text-[length:--spacing(16)] leading-[--spacing(20)] font-normal text-white">
                {sheet.caption}
            </p>
            <div
                aria-hidden="true"
                className="absolute top-[--spacing(241.77)] left-[--spacing(13)] flex min-h-[--spacing(294.45)] w-[--spacing(296)] flex-col items-center gap-[--spacing(18.6)] rounded-t-[--spacing(18.597)] bg-[#141414] px-[--spacing(15.497)] pt-[--spacing(15.497)] pb-[--spacing(38.744)]"
            >
                <div className="flex w-full flex-col items-center gap-[--spacing(12.4)]">
                    <span className="h-[--spacing(3.874)] w-[--spacing(38.74)] rounded-full bg-[#454545]" />
                    {creator && <ClanAccountRow account={creator} />}
                    <span className="h-[--spacing(0.775)] w-full bg-[#232323]" />
                    <div className="flex w-full flex-col gap-[--spacing(6.2)]">
                        {clans.map((account) => (
                            <ClanAccountRow key={account.name} account={account} />
                        ))}
                    </div>
                </div>
                <div className="flex h-[--spacing(37.19)] w-full items-center justify-center rounded-[--spacing(6.199)] border-[length:--spacing(0.775)] border-[#21374A] bg-[#141414]">
                    <span className={cn(CAP, "text-[length:--spacing(10.848)] leading-[--spacing(13)] font-medium tracking-[-0.02em] text-white")}>
                        {sheet.footerLabel}
                    </span>
                </div>
            </div>
            </div>
        </div>
    )
}

function ClanAccountRow({ account }: { account: ClanAccount }) {
    return (
        <div
            className={cn(
                "flex w-full items-center justify-between gap-[--spacing(13.95)] rounded-[--spacing(9.298)] bg-[#202020] py-[--spacing(7.749)] pr-[--spacing(15.497)] pl-[--spacing(7.749)]",
                account.selected ? "h-[--spacing(48.04)] border-[length:--spacing(0.775)] border-[#3A64FF]" : "h-[--spacing(46.49)]"
            )}
        >
            <div className="flex min-w-0 items-center gap-[--spacing(6.2)]">
                <span className="relative size-[--spacing(30.99)] shrink-0 overflow-hidden rounded-[--spacing(6.199)] bg-black">
                    <Image
                        src={account.avatar.src}
                        alt=""
                        width={account.avatar.width}
                        height={account.avatar.height}
                        sizes="48px"
                        draggable={false}
                        className="h-full w-full scale-[1.08] object-cover"
                    />
                </span>
                <div className="flex flex-col justify-center gap-[--spacing(3.5)] supports-[text-box:trim-both_cap_alphabetic]:gap-[--spacing(9.3)]">
                    <span className={cn(CAP, "text-[length:--spacing(10.848)] leading-[--spacing(13)] font-normal tracking-[-0.02em] text-white")}>
                        {account.name}
                    </span>
                    <span
                        className={cn(
                            CAP,
                            "text-[length:--spacing(9.298)] leading-[--spacing(11)] tracking-[-0.02em] text-[#969696]",
                            account.subtitle.startsWith("@") ? "font-medium" : "font-normal"
                        )}
                    >
                        {account.subtitle}
                    </span>
                </div>
            </div>
            {account.selected && (
                <svg viewBox="0 0 24 24" className="size-[--spacing(18.6)] shrink-0">
                    <circle cx="12" cy="12" r="10" fill="#3A64FF" />
                    <path d="M8.5 12.2l2.3 2.3 4.7-4.7" stroke="#202020" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                </svg>
            )}
        </div>
    )
}

// Loops's right-phone overlay (Figma "LOOPS" Group 1410188891): 69% black,
// 45° white hatching, dashed #B9C6DE border, and centred label in design px
// of the 322.33 × 667 phone (`--spacing` = 100cqw / 322.33).
const AREA_STROKE = 1.63
function HatchedAreaOverlay({ area }: { area: HatchedAreaAnnotation }) {
    return (
        <div className="@container absolute inset-0">
            <div style={{ "--spacing": "calc(100cqw / 322.33)" } as CSSProperties} className="absolute inset-0 font-sans antialiased">
                <div
                    className="absolute"
                    style={{
                        left: `calc(var(--spacing) * ${area.x})`,
                        top: `calc(var(--spacing) * ${area.y})`,
                        width: `calc(var(--spacing) * ${area.width})`,
                        height: `calc(var(--spacing) * ${area.height})`,
                    }}
                >
                    <div
                        className="absolute inset-0 overflow-hidden bg-black/69"
                        style={{
                            borderRadius: `calc(var(--spacing) * ${area.radius})`,
                            backgroundImage:
                                "repeating-linear-gradient(135deg, rgba(255, 255, 255, 0.24) 0 var(--spacing), transparent var(--spacing) calc(var(--spacing) * 21))",
                        }}
                    />
                    <svg viewBox={`0 0 ${area.width} ${area.height}`} className="absolute inset-0 size-full overflow-visible">
                        <rect
                            x={AREA_STROKE / 2}
                            y={AREA_STROKE / 2}
                            width={area.width - AREA_STROKE}
                            height={area.height - AREA_STROKE}
                            rx={area.radius - AREA_STROKE / 2}
                            fill="none"
                            stroke="#B9C6DE"
                            strokeWidth={AREA_STROKE}
                            strokeDasharray="10 7"
                        />
                    </svg>
                    <p
                        className="absolute left-1/2 w-max -translate-x-1/2 text-[length:--spacing(16)] leading-[--spacing(20)] font-normal whitespace-pre-line text-white"
                        style={{
                            top: `calc(var(--spacing) * ${area.labelTop})`,
                        }}
                    >
                        {area.label}
                    </p>
                </div>
            </div>
        </div>
    )
}

// Blue S-curve linking the Loops expand button to the Loop Expand screen
// (Figma "LOOPS": Ellipse 2716 + Ellipse 2717 + Vector 4775 in 1180 × 767).
function LoopsConnector() {
    return (
        <svg viewBox="0 0 1180 767" aria-hidden="true" className="pointer-events-none absolute inset-0 hidden size-full lg:block">
            <path
                d="M 369 608 C 402 608 413 590 413.5 525 C 414 460 425 442 464 442"
                fill="none"
                stroke="#0080FF"
                strokeWidth="4"
                strokeLinecap="round"
            />
            <circle cx="361" cy="608" r="6.5" fill="#1D1AEB" stroke="#0080FF" strokeWidth="3" />
            <circle cx="472" cy="442" r="6.5" fill="#1D1AEB" stroke="#0080FF" strokeWidth="3" />
        </svg>
    )
}

// Grove's zoomed clan post card (Figma "GROVE" Frame 272), scaled in design px
// of the 414px card (`--spacing` = 100cqw / 414). Fixed app materials.
function PostCardOverlay({ card }: { card: PostCardAnnotation }) {
    return (
        <div
            style={{ "--spacing": "calc(100cqw / 414)" } as CSSProperties}
            className="flex w-full flex-col items-start gap-[--spacing(10)] rounded-[--spacing(24)] border-[length:--spacing(1)] border-[#1F252A] bg-[#0B1014] p-[--spacing(24)] font-sans antialiased shadow-[0_24px_60px_rgba(0,0,0,0.7)]"
        >
            <div className="flex w-full items-start gap-[--spacing(12)]">
                {/* Left rail: author avatar + thread line curving toward the reactions. */}
                <div className="flex w-[--spacing(40)] shrink-0 flex-col items-end gap-[--spacing(8)]">
                    <span className="relative size-[--spacing(40)] shrink-0 overflow-hidden rounded-[--spacing(8)] bg-black">
                        <Image
                            src={card.avatar.src}
                            alt=""
                            width={card.avatar.width}
                            height={card.avatar.height}
                            sizes="64px"
                            draggable={false}
                            className="h-full w-full scale-[1.06] object-cover"
                        />
                    </span>
                    <span aria-hidden="true" className="h-[--spacing(249.92)] w-[--spacing(19.7)] rounded-bl-[--spacing(8)] border-b-[length:--spacing(1)] border-l-[length:--spacing(1)] border-[#1F252A]" />
                </div>

                {/* Right column: header, caption, hashtags, artwork, and reaction pills. */}
                <div className="flex min-w-0 flex-1 flex-col items-start gap-[--spacing(8)]">
                    <div className="flex w-full flex-col items-start gap-[--spacing(10)] supports-[text-box:trim-both_cap_alphabetic]:gap-[--spacing(16)]">
                        <div className="flex h-[--spacing(24)] w-full items-center justify-between gap-[--spacing(4)]">
                            <div className="flex items-center gap-[--spacing(4)]">
                                <span className={cn(CAP, "text-[length:--spacing(16)] leading-[--spacing(19)] font-semibold text-white")}>
                                    {card.author}
                                </span>
                                <span aria-hidden="true" className={cn(CAP, "text-[length:--spacing(14)] leading-[--spacing(17)] font-normal tracking-[-0.02em] text-[#969696]")}>
                                    •
                                </span>
                                <span className={cn(CAP, "text-[length:--spacing(14)] leading-[--spacing(17)] font-normal tracking-[-0.02em] text-[#969696]")}>
                                    {card.time}
                                </span>
                            </div>
                            <svg viewBox="0 0 24 24" aria-hidden="true" className="size-[--spacing(24)] shrink-0">
                                <circle cx="12" cy="5.5" r="1.7" fill="#FFFFFF" />
                                <circle cx="12" cy="12" r="1.7" fill="#FFFFFF" />
                                <circle cx="12" cy="18.5" r="1.7" fill="#FFFFFF" />
                            </svg>
                        </div>

                        <div className="flex w-full flex-col items-start gap-[--spacing(10)] supports-[text-box:trim-both_cap_alphabetic]:gap-[--spacing(16)]">
                            <p className={cn(CAP, "text-[length:--spacing(14)] leading-[--spacing(17)] font-medium text-[#E5E5E5]")}>
                                {card.caption}
                            </p>
                            <div className="flex flex-wrap items-center gap-[--spacing(4)]">
                                {card.hashtags.map((tag) => (
                                    <span key={tag} className={cn(CAP, "text-[length:--spacing(14)] leading-[--spacing(17)] font-normal text-[#FFB700]")}>
                                        {tag}
                                    </span>
                                ))}
                            </div>
                            <div className="relative h-[--spacing(176.63)] w-full overflow-hidden rounded-[--spacing(14.52)] bg-[#D4D4D4]">
                                <Image
                                    src={card.image.src}
                                    alt=""
                                    width={card.image.width}
                                    height={card.image.height}
                                    sizes="(min-width: 1024px) 320px, 85vw"
                                    draggable={false}
                                    className="h-full w-full scale-[1.03] object-cover"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-[--spacing(4)]" aria-hidden="true">
                        {/* Star pill with its blurred #FFB700 glow behind the icon. */}
                        <span className="relative flex h-[--spacing(32)] items-center gap-[--spacing(4)] overflow-hidden rounded-[--spacing(16)] bg-[#212629] px-[--spacing(8)] py-[--spacing(4)]">
                            <span className="pointer-events-none absolute top-[--spacing(4)] left-[--spacing(8)] size-[--spacing(24)] rounded-full bg-[#FFB700]/75 blur-[--spacing(10.15)]" />
                            <svg viewBox="0 0 24 24" className="relative size-[--spacing(24)] shrink-0">
                                <path
                                    d="M13.73 3.51l1.76 3.52c.24.49.88.96 1.42 1.05l3.19.53c2.04.34 2.52 1.82 1.05 3.28l-2.48 2.48c-.42.42-.65 1.23-.52 1.81l.71 3.07c.56 2.43-.73 3.37-2.88 2.1l-2.99-1.77c-.54-.32-1.43-.32-1.98 0l-2.99 1.77c-2.14 1.27-3.44.32-2.88-2.1l.71-3.07c.13-.58-.1-1.39-.52-1.81L2.85 11.9c-1.46-1.46-.99-2.94 1.05-3.28l3.19-.53c.53-.09 1.17-.56 1.41-1.05l1.76-3.52c.96-1.91 2.52-1.91 3.47 0z"
                                    fill="#FFB700"
                                />
                            </svg>
                            <span className={cn(CAP, "relative text-[length:--spacing(14)] leading-[--spacing(17)] font-medium tracking-[-0.02em] text-white")}>
                                {card.stats.stars}
                            </span>
                        </span>

                        <span className="flex h-[--spacing(32)] items-center gap-[--spacing(4)] rounded-[--spacing(16)] bg-[#212629] px-[--spacing(8)] py-[--spacing(4)]">
                            <svg viewBox="0 0 24 24" className="size-[--spacing(24)] shrink-0">
                                <path
                                    d="M16.52 5.65l-3.1-.4c-.6-.1-1.15-.1-1.65 0l-3.8-.5c-2.25-.2-3.4.85-3.15 2.7l.9 6.6c.2 1.45 1.15 2.25 2.6 2.25h2.4c.55 0 .9.45.8 1l-.5 3.2c-.2 1.05.5 1.9 1.55 1.9.8 0 1.45-.5 1.75-1.3l2.2-5.45c.2-.5.2-1.1.2-1.6V7.4c0-1-.55-1.65-1.3-1.75z"
                                    fill="#4B5761"
                                />
                                <rect x="18" y="6" width="3" height="10" rx="1.4" fill="#4B5761" />
                            </svg>
                            <span className={cn(CAP, "text-[length:--spacing(14)] leading-[--spacing(17)] font-medium tracking-[-0.02em] text-white")}>
                                {card.stats.dislikes}
                            </span>
                        </span>

                        <span className="flex h-[--spacing(32)] items-center gap-[--spacing(4)] rounded-[--spacing(16)] bg-[#212629] px-[--spacing(8)] py-[--spacing(4)]">
                            <svg viewBox="0 0 24 24" className="size-[--spacing(24)] shrink-0">
                                <path
                                    d="M16.5 3.5h-9c-2.8 0-4.5 1.7-4.5 4.5v5.5c0 2.8 1.7 4.5 4.5 4.5h1.2c.4 0 .95.28 1.2.6l1.35 1.8c.55.73 1.45.73 2 0l1.35-1.8c.28-.37.75-.6 1.2-.6h.7c2.8 0 4.5-1.7 4.5-4.5V8c0-2.8-1.7-4.5-4.5-4.5z"
                                    fill="#4B5761"
                                />
                            </svg>
                            <span className={cn(CAP, "text-[length:--spacing(14)] leading-[--spacing(17)] font-medium tracking-[-0.02em] text-white")}>
                                {card.stats.comments}
                            </span>
                        </span>

                        <span className="flex h-[--spacing(32)] items-center gap-[--spacing(4)] rounded-[--spacing(16)] bg-[#212629] px-[--spacing(8)] py-[--spacing(4)]">
                            <svg viewBox="0 0 24 24" className="size-[--spacing(24)] shrink-0">
                                <circle cx="12" cy="12" r="9.5" fill="#4B5761" />
                                <path
                                    d="M15.7 8.3l-7.2 2.9 2.7 1.3 1.3 2.7 3.2-6.9z"
                                    fill="#212629"
                                />
                            </svg>
                            <span className={cn(CAP, "text-[length:--spacing(14)] leading-[--spacing(17)] font-medium tracking-[-0.02em] text-white")}>
                                {card.stats.shares}
                            </span>
                        </span>
                    </div>
                </div>
            </div>
        </div>
    )
}

// The design's maroon note: 75% #410000 over a 2px blur, its label centred
// as a block (lines left-aligned, as in the design).
function Note({ note, className }: { note: ScreenNote; className?: string }) {
    return (
        <div
            className={cn("absolute flex items-center justify-center bg-[rgba(65,0,0,0.75)] p-[4%] leading-[1.28] text-white backdrop-blur-[2px]", className)}
            style={{
                left: `${(note.x / PHONE_W) * 100}%`,
                top: `${(note.y / PHONE_H) * 100}%`,
                width: `${(note.width / PHONE_W) * 100}%`,
                height: `${(note.height / PHONE_H) * 100}%`,
            }}
        >
            <p className="whitespace-pre-line">{note.label}</p>
        </div>
    )
}
