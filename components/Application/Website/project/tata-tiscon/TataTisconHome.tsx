import type { CSSProperties } from "react"
import Image from "next/image"
import { revealDelay } from "@/lib/motion"
import { cn } from "@/lib/utils"

// The Tata Tiscon home page hero ("Building Strength. Shaping Dreams."),
// rebuilt in markup for the laptop showcase (Figma "Container", 1180 × 767)
// on the clean Kalinganagar steel-plant photo: the dark wash that darkens the
// left, the two-tone headline, the sub-line and the glass "Explore Our Range"
// button.
//
// Scale: like FlexworxHome, `--spacing` is one design pixel of the frame
// (100cqw ÷ 1180; LaptopFrame's outer box is the @container), so the screen
// shrinks as one piece. The screen sits inside the 4px bezel, so every
// left/top below is the design's minus 4. `CAP` is Figma's leading-trim.
// Keep the `length:` hint on `text-[…]` sizes, or `cn` reads them as colours.
//
// These are the client site's own colours (white type, the Tata gold
// #FAC803), a material like the photo, so they stay the same in both themes.
// The design sets the type in Lato; the portfolio is Geist-only (CLAUDE.md),
// so it is rebuilt in Geist — the weight and gold carry the look. The whole
// screen is one picture to assistive tech (`role="img"` + the label), as the
// screenshot it replaces was; its button is a picture of the site's, not a
// control of this page.
//
// The photo is the client's banner (public/img/projects/tata-tiscon/
// hero-steelplant.webp, 1770 × 1151; TODO(content): a 2× original), filling
// the screen as in the design with plain `object-cover`.

const CAP = "[text-box:trim-both_cap_alphabetic]"
const GOLD = "#FAC803"

export default function TataTisconHome({ label }: { label: string }) {
    return (
        <div
            role="img"
            aria-label={label}
            style={{ "--spacing": "calc(100cqw / 1180)" } as CSSProperties}
            className="absolute inset-0 overflow-hidden bg-black font-sans antialiased"
        >
            <div className="pf-settle absolute inset-0">
                <Image
                    src="/img/projects/tata-tiscon/hero-steelplant.webp"
                    alt=""
                    fill
                    quality={90}
                    sizes="(min-width: 1280px) 1172px, calc(100vw - 32px)"
                    className="object-cover"
                />
            </div>

            {/* "Background Shape": the 281.8° wash that darkens the left so the
                headline reads over the lit plant. */}
            <span aria-hidden className="absolute inset-0 bg-[linear-gradient(281.8deg,transparent_13.46%,#000_90.84%)]" />

            {/* "Container": headline, then the sub-line + button, vertically
                centred and inset from the left. */}
            <div className="absolute top-1/2 left-[--spacing(81.51)] flex w-[--spacing(480.55)] -translate-y-1/2 flex-col items-start gap-[--spacing(61.57)]">
                <h3
                    data-reveal="up"
                    style={revealDelay(260)}
                    className={cn(CAP, "text-[length:--spacing(61.565)] leading-[1.04] font-bold tracking-[-0.02em] whitespace-nowrap text-white")}
                >
                    Building <span style={{ color: GOLD }}>Strength.</span>
                    <br />
                    Shaping <span style={{ color: GOLD }}>Dreams.</span>
                </h3>

                <div data-reveal="up" style={revealDelay(380)} className="flex flex-col items-start gap-[--spacing(20.52)]">
                    <p className={cn(CAP, "text-[length:--spacing(17.101)] leading-[--spacing(21)] font-normal text-white")}>Trusted for 25 Years with the Best 550SD Rebars.</p>

                    <span className="group/cta flex items-center gap-[--spacing(13.68)] rounded-[--spacing(10.26)] border-[length:--spacing(0.855)] border-[#6C6C6C] bg-black/60 px-[--spacing(20.52)] py-[--spacing(13.68)] backdrop-blur-[--spacing(3.42)] transition-colors duration-500 ease-(--ease-pf) hover:bg-black/75">
                        <span className={cn(CAP, "text-[length:--spacing(17.101)] leading-[--spacing(21)] font-medium whitespace-nowrap text-white")}>Explore Our Range</span>
                        <span className="grid size-[--spacing(20.52)] shrink-0 place-items-center rounded-full bg-white text-black">
                            <svg
                                aria-hidden
                                viewBox="0 0 16 16"
                                fill="none"
                                className="w-[--spacing(11)] overflow-visible transition-transform duration-500 ease-(--ease-pf) group-hover/cta:translate-x-[--spacing(2)]"
                            >
                                <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </span>
                    </span>
                </div>
            </div>
        </div>
    )
}
