"use client"

import Image from "next/image"
import { Dialog } from "@base-ui/react/dialog"
import type { ImageAsset } from "@/lib/content/designer"
import type { KeyScreen, ScreenNote } from "@/lib/content/projects"
import { cn } from "@/lib/utils"

// The phone render's size in the Figma "HOME" frame; notes are placed in it.
const PHONE_W = 322.33
const PHONE_H = 667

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
    const image = screen?.image
    const notes = detail?.notes ?? []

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
                        // Corners: the design's are smoothed (Figma corner smoothing, not a
                        // circle). Fitted to the 2× export, they are a 122px radius with
                        // `corner-shape: superellipse(1.24)` (0.3px rms off the traced
                        // hairline, against 0.65px for a plain 108px circle). Browsers without
                        // corner-shape (Safari/iOS, Firefox) get the same curve from the
                        // squircle polyfill, which reads the K and the 108 → 122px radius
                        // scale (10.339 / 9.153) from the two registered properties.
                        <div className="@container relative mt-3 flex w-full flex-col gap-4 overflow-clip rounded-[28px] border border-pf-line bg-pf-canvas p-6 sm:p-8 lg:mt-0 lg:block lg:aspect-[1180/767] lg:rounded-[9.153cqw] lg:p-0 lg:supports-[corner-shape:round]:rounded-[10.339cqw] lg:supports-[corner-shape:round]:[corner-shape:superellipse(1.24)] lg:[--pf-corner-k:1.24] lg:[--pf-corner-scale:1.1296]">
                            <Phone image={image} note={notes[1]} className="top-[13.051cqw] left-[68.475cqw]" />
                            {/* Fades the top of the back copy so the text sits on the canvas. It
                                starts 4px above the design's 154 so the phone's anti-aliased top
                                edge doesn't peek out as a hairline. */}
                            <div
                                aria-hidden="true"
                                className="absolute top-[calc(13.051cqw-4px)] left-[40cqw] hidden h-[calc(33.136cqw+4px)] w-[63.644cqw] bg-linear-to-b from-pf-canvas from-[22.12%] to-transparent lg:block"
                            />
                            <Dialog.Title className="text-[28px] leading-[1.04] font-medium tracking-[-0.03em] text-pf-ink lg:absolute lg:top-[8.475cqw] lg:left-[40cqw] lg:text-[length:3.051cqw]">
                                {detail.title}
                            </Dialog.Title>
                            <Dialog.Description className="text-base leading-[1.28] text-pf-subtle lg:absolute lg:top-[13.644cqw] lg:left-[40cqw] lg:w-[55.763cqw] lg:text-[length:1.695cqw] lg:leading-[2.203cqw]">
                                {detail.text}
                            </Dialog.Description>
                            <Phone image={image} note={notes[0]} className="top-[27.966cqw] left-[40cqw]" />
                            <Phone image={image} labelled className="top-[4.237cqw] left-[4.237cqw]" />

                            {/* Below lg: the one phone, carrying every note. */}
                            <div className="relative mx-auto mt-4 aspect-[322.33/667] w-[min(260px,70%)] lg:hidden">
                                <PhoneImage image={image} labelled />
                                {notes.map((note) => (
                                    <Note key={note.label} note={note} className="text-xs" />
                                ))}
                            </div>
                        </div>
                    )}
                </Dialog.Popup>
            </Dialog.Portal>
        </Dialog.Root>
    )
}

// A copy of the screen at the design's 322.33px (27.316cqw), desktop only,
// placed by `className`, with an optional note on it. Only the whole screen
// (`labelled`) carries the alt text; the two copies repeat the same picture,
// so their images are empty-alt — but a note's label is real text and is read.
function Phone({ image, note, labelled, className }: { image: ImageAsset; note?: ScreenNote; labelled?: boolean; className?: string }) {
    return (
        <div className={cn("absolute hidden aspect-[322.33/667] w-[27.316cqw] lg:block", className)}>
            <PhoneImage image={image} labelled={labelled} />
            {/* Figma rounds the 128% line height to whole px: 20px here, 26px in the
                description (CSS would keep 20.48 / 25.6 and sit the text ~1.5px high). */}
            {/* The label's box matches the design's (43px into the Moments note in
                both), but Chrome sets Geist's 16px glyphs 1.5px higher in it than
                Figma does (measured against the 2× export), hence the nudge. */}
            {note && <Note note={note} className="text-[length:1.356cqw] leading-[1.695cqw] [&>p]:translate-y-[0.127cqw]" />}
        </div>
    )
}

function PhoneImage({ image, labelled }: { image: ImageAsset; labelled?: boolean }) {
    return (
        <Image
            src={image.src}
            alt={labelled ? image.alt : ""}
            width={image.width}
            height={image.height}
            sizes="(min-width: 1024px) 28vw, 260px"
            draggable={false}
            className="h-full w-full object-contain"
        />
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
