import type { CSSProperties } from "react"
import Image from "next/image"
import RevealLines from "@/components/Application/Website/portfolio/RevealLines"
import { PAGE_FRAME, SECTION_BAND } from "@/components/Application/Website/portfolio/Section"
import { WORKS_CONTENT, type CollageTile } from "@/lib/content/works"
import { revealDelay, STAGGER_MS } from "@/lib/motion"
import { cn } from "@/lib/utils"

const { hero } = WORKS_CONTENT

// Figma px on the 1180px card → cqw of the card (px ÷ 11.8), so the whole
// composition scales as one piece instead of reflowing.
const cqw = (px: number) => `${(px / 11.8).toFixed(3)}cqw`

// The design's teal bloom, sampled from the export: brightest along the
// left edge a quarter of the way down, gone into the card's #000D08 by
// ~850px across. One radial gradient reproduces the blurred, rotated
// rectangle Figma uses (a 209px blur filter would cost far more to paint).
// It's a child of the card, not the card's own background, because cqw
// resolves against the nearest container *ancestor*.
const GLOW: CSSProperties = {
    backgroundImage: `radial-gradient(ellipse ${cqw(850)} ${cqw(800)} at 0% 25%, #114b4e 0%, #033537 35%, #01211f 59%, #00130f 80%, #000d08 100%)`,
}

// The Works hero (Figma "WORK" frame): a 1180 × 670 card in its own dark
// teal — a material, like the device frames, so it's the same in both
// themes — with the headline and lead top left and a collage of five tiles
// cut off by the card's edges.
//
// From `lg` everything sits where the Figma puts it, in cqw. The headline
// box starts 12px above the design's cap-height top (52px at 1.15 leading),
// and the lead 13px under the headline box, which lands it on the design's
// 221px. Below `lg` the card stacks: copy first, then the four photos in a
// two-column grid (the arrow artwork only makes sense in the full collage).
//
// Motion: the card lifts in on first paint (it's already in view), the
// headline's lines rise out of their masks, then the lead and the tiles
// fade in turn.
export default function WorksHero() {
    return (
        <section aria-labelledby="works-title" className={cn(PAGE_FRAME, SECTION_BAND)}>
            <div data-intro="lift" className="@container relative overflow-hidden rounded-[28px] bg-[#000d08] sm:rounded-[50px] lg:aspect-[1180/670]">
                <div aria-hidden className="absolute inset-0" style={GLOW} />

                <div className="relative px-7 pt-10 pb-8 sm:px-12 sm:pt-14 sm:pb-10 lg:absolute lg:top-[7.458cqw] lg:left-[8.475cqw] lg:w-[37.3cqw] lg:p-0">
                    <RevealLines
                        as="h1"
                        id="works-title"
                        mode="intro"
                        lines={hero.title}
                        className="text-[clamp(2.25rem,7vw,3.25rem)] leading-[1.15] tracking-[-0.03em] text-[#b0e6d1] lg:text-[4.407cqw]"
                    />
                    <p
                        data-intro="up"
                        style={revealDelay(220)}
                        className="mt-4 max-w-[420px] text-base leading-[1.25] tracking-[-0.015em] text-pretty text-[#577a6d] sm:text-[17px] lg:mt-[1.136cqw] lg:w-[33.305cqw] lg:max-w-none lg:text-[max(14px,1.356cqw)]"
                    >
                        {hero.text}
                    </p>
                </div>

                {/* `relative` keeps the grid above the glow on phones; from lg
                    it's static, so the tiles are placed against the card. */}
                <div aria-hidden className="relative grid grid-cols-2 gap-3 px-3 pb-3 sm:gap-4 sm:px-4 sm:pb-4 lg:static lg:block lg:p-0">
                    {hero.tiles.map((tile, index) => (
                        <Tile key={tile.id} tile={tile} delay={320 + index * STAGGER_MS} />
                    ))}
                </div>
            </div>
        </section>
    )
}

// The design's 50px corner, in px rather than cqw: tiles sit flush with the
// card's own corners, and the card's radius is a fixed 50px, so a tile corner
// that shrank with the card below 1280 left a wedge of card inside the curve.
const ROUND: Record<CollageTile["round"], string> = {
    bottom: "lg:rounded-t-none lg:rounded-b-[50px]",
    top: "lg:rounded-b-none lg:rounded-t-[50px]",
}

function Tile({ tile, delay }: { tile: CollageTile; delay: number }) {
    const place = {
        "--x": cqw(tile.x),
        "--y": cqw(tile.y),
        "--w": cqw(tile.w),
        "--h": cqw(tile.h),
        ...revealDelay(delay),
    } as CSSProperties

    // Stacked (below lg) the tiles are concentric with the card: its 28px /
    // 50px corner less the grid's 12px / 16px inset.
    return (
        <div
            data-intro="fade"
            style={place}
            className={cn(
                "relative aspect-[4/5] overflow-hidden rounded-[16px] sm:rounded-[34px] lg:absolute lg:top-(--y) lg:left-(--x) lg:aspect-auto lg:h-(--h) lg:w-(--w)",
                ROUND[tile.round],
                "bg-[#0a1a16]",
                tile.phone === false && "hidden lg:block"
            )}
        >
            <Image src={tile.image.src} alt={tile.image.alt} fill preload={tile.y === 0} sizes="(min-width: 1024px) 34vw, 50vw" className="object-cover" />
        </div>
    )
}
