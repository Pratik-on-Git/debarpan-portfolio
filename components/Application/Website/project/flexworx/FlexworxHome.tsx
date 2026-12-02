import type { CSSProperties } from "react"
import Image from "next/image"
import { revealDelay } from "@/lib/motion"
import { cn } from "@/lib/utils"

// The Flexworx home page hero ("Every Space Tells a Story."), rebuilt in
// markup for the laptop showcase (Figma "MacBook Air - 2", 1180 × 767) on
// the clean workstation photo: the dark wash from the top-left corner, the
// headline, the intro and its "Tell your story" button, and the carousel
// pager.
//
// Scale: like the Urban Guest pages, `--spacing` is one design pixel of the
// frame (100cqw ÷ 1180; LaptopFrame's outer box is the @container), so
// `w-163.17` is the design's 163.17px and the screen shrinks as one piece.
// Figma places children from the frame's outer edge, the screen starts
// inside the 4px bezel, so every left/top below is the design's minus 4.
// `CAP` is Figma's leading-trim (text boxes are cap height). Keep the
// `length:` hint on `text-[…]` sizes, or `cn` reads them as colours.
//
// These are the client site's own colours (cream type, sage pill), a
// material like the photo, so they stay the same in both themes. The whole
// screen is one picture to assistive tech (`role="img"` + the label), as
// the screenshot it replaces was; its button and pager are a picture of
// the site's, not controls of this page.
//
// The photo is the client's upscaled original (public/img/projects/
// flexworx/hero-workstation.webp, 2360 × 1534, 2× the screen); it fills
// the screen as in the design (checked against the export: plain
// `object-cover` lines up to the pixel).

const CAP = "[text-box:trim-both_cap_alphabetic]"
const TEXT_SM = "text-[length:--spacing(14.75)] leading-[--spacing(19)]"

export default function FlexworxHome({ label }: { label: string }) {
    return (
        <div
            role="img"
            aria-label={label}
            style={{ "--spacing": "calc(100cqw / 1180)" } as CSSProperties}
            className="absolute inset-0 overflow-hidden bg-[#1E3B30] font-sans antialiased"
        >
            <div className="pf-settle absolute inset-0">
                <Image
                    src="/img/projects/flexworx/hero-workstation.webp"
                    alt=""
                    fill
                    quality={90}
                    sizes="(min-width: 1280px) 1172px, calc(100vw - 32px)"
                    className="object-cover"
                />
            </div>

            {/* "Rectangle 12114": the black wash that darkens the top-left so
                the cream headline reads on the grey floor. Figma's CSS for it
                (a 1298 × 1505 box rotated 30°) doesn't land where Figma draws
                it under any CSS pivot, so this is the wash measured from the
                design export against the clean photo: 70% black in the
                corner, clear by just past the middle, running down-right. */}
            <span aria-hidden className="absolute inset-0 bg-[linear-gradient(120deg,rgba(0,0,0,0.7)_3%,transparent_56%)]" />

            <p
                data-reveal="up"
                style={revealDelay(260)}
                className={cn(
                    CAP,
                    "absolute top-[--spacing(208.03)] left-[--spacing(88.19)] text-[length:--spacing(66.375)] leading-[1.15] font-normal tracking-[-0.05em] whitespace-nowrap text-[#FFFCE1]"
                )}
            >
                Every
                <br />
                Space Tells
                <br />a Story.
            </p>

            <div
                data-reveal="up"
                style={revealDelay(380)}
                className="absolute bottom-[--spacing(88.19)] left-[--spacing(88.19)] flex w-[--spacing(486.75)] flex-col items-start gap-[--spacing(22.12)]"
            >
                <p className={cn(CAP, TEXT_SM, "font-normal text-[rgba(255,246,223,0.75)]")}>
                    Flexworx provides fully managed, flexible workspaces for start-ups, growing brands and global enterprises. We lease spaces directly from landlords and developers, design and operate them, and offer scalable office solutions tailored to every stage of business growth.
                </p>
                <span className="group/cta flex h-[--spacing(47.02)] items-center gap-[--spacing(9.22)] rounded-[--spacing(24.89)] bg-[#C2DCB7] px-[--spacing(22.125)] text-[#1F3516] transition-colors duration-500 ease-(--ease-pf) hover:bg-[#D2E8C8]">
                    <span className={cn(CAP, TEXT_SM, "font-medium whitespace-nowrap")}>Tell your story</span>
                    <svg
                        aria-hidden
                        viewBox="0 0 6 12"
                        fill="none"
                        className="h-[--spacing(11.06)] w-[--spacing(5.52)] overflow-visible transition-transform duration-500 ease-(--ease-pf) group-hover/cta:translate-x-[--spacing(3)]"
                    >
                        <path d="M0.5 0.5 5.5 6 0.5 11.5" stroke="currentColor" strokeWidth="1.84" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </span>
            </div>

            {/* The hero carousel's pager: the current slide is the long bar. */}
            <div
                data-reveal="fade"
                style={revealDelay(480)}
                className="absolute top-[--spacing(623.8)] left-[--spacing(920.64)] flex h-[--spacing(47.02)] w-[--spacing(163.17)] items-center justify-center gap-[--spacing(9.22)] rounded-[--spacing(22.125)] bg-[rgba(76,76,76,0.75)] backdrop-blur-[--spacing(5.53)]"
            >
                <span className="h-[--spacing(7.38)] w-[--spacing(69.14)] rounded-full bg-white/75" />
                {[0, 1, 2].map((dot) => (
                    <span key={dot} className="size-[--spacing(7.38)] rounded-full bg-white/50" />
                ))}
            </div>
        </div>
    )
}
