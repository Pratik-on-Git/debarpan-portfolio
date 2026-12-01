import Image from "next/image"
import type { CSSProperties } from "react"
import type { WallTile } from "@/lib/content/projects"
import { cn } from "@/lib/utils"

// The Results wall (Hibiscus District's "The difference it made."): the
// Figma's 1280 × 577 frame of rounded photo tiles running off every edge,
// under a radial vignette that sinks the outer ring into the canvas.
//
// Everything is placed in cqw of the frame (px ÷ 12.8), so the wall scales
// as one piece. Each tile is the inside of its Figma square (the black frame
// is the canvas showing between photos, so the light page gets white gaps),
// and only the part of it inside the frame carries a photo.
//
// Motion, all CSS ("Results wall" in globals.css), on three nested layers so
// the transforms never fight:
// - the wall zooms out from the two middle tiles as the section scrolls up
//   (1.55 → 1, at rest when centred) and pushes back in as it leaves;
// - each photo counter-zooms inside its window as the wall settles, so the
//   tiles read as windows with depth rather than flat pictures;
// - at rest each photo breathes in and out on its own slow clock, and hovering
//   a tile leans into it.
// Without scroll-driven animations the wall simply sits at rest (still
// breathing); with reduced motion nothing moves.
const FRAME_W = 1280
const FRAME_H = 577
const TILE = 315.15
const RADIUS = 55.47

const cq = (px: number) => `${px / (FRAME_W / 100)}cqw`

export default function ResultsWall({ tiles, alt }: { tiles: WallTile[]; alt: string }) {
    return (
        <div role="img" aria-label={alt} className="pf-wall @container absolute inset-0 overflow-hidden bg-pf-canvas">
            <div className="pf-wall-zoom absolute inset-0">
                {tiles.map((tile, i) => {
                    const x = tile.x + tile.border
                    const y = tile.y + tile.border
                    const size = TILE - 2 * tile.border
                    // The photo's share of the tile: clipped to the frame.
                    const left = Math.max(0, x) - x
                    const top = Math.max(0, y) - y
                    const right = Math.min(FRAME_W, x + size) - x
                    const bottom = Math.min(FRAME_H, y + size) - y
                    const breathe = {
                        "--breathe-duration": `${9 + (i % 4) * 1.6}s`,
                        "--breathe-delay": `${-(i * 2.7) % 11}s`,
                    } as CSSProperties
                    return (
                        <div
                            key={tile.image.src}
                            className="group absolute overflow-hidden"
                            style={{ left: cq(x), top: cq(y), width: cq(size), height: cq(size), borderRadius: cq(RADIUS - tile.border) }}
                        >
                            <div className="pf-wall-photo absolute" style={{ left: cq(left), top: cq(top), width: cq(right - left), height: cq(bottom - top) }}>
                                <div className="pf-wall-breathe absolute inset-0" style={breathe}>
                                    <Image
                                        src={tile.image.src}
                                        alt=""
                                        fill
                                        quality={90}
                                        sizes="(min-width: 1280px) 310px, 25vw"
                                        className={cn("object-cover transition-transform duration-700 ease-(--ease-pf)", "group-hover:scale-[1.06]")}
                                    />
                                </div>
                            </div>
                        </div>
                    )
                })}
            </div>

            {/* The Figma's "Ellipse 1": 2730 × 896, clear in the middle and the
                canvas colour from 65% out. It stays put while the wall zooms,
                so tiles slide in and out of the dark rather than the edges. */}
            <div
                aria-hidden
                className="pf-wall-vignette pointer-events-none absolute left-1/2 -translate-x-1/2"
                style={{
                    width: cq(2730),
                    height: cq(896),
                    top: `calc(50% - ${cq(448)} - ${cq(12.16)})`,
                }}
            />
        </div>
    )
}
