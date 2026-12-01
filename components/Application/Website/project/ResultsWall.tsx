import Image from "next/image"
import type { CSSProperties } from "react"
import type { WallTile } from "@/lib/content/projects"
import { cn } from "@/lib/utils"

// The Results wall (Hibiscus District's "The difference it made."): the
// Figma's 1280 × 577 frame of rounded photo tiles running off every edge,
// under a radial vignette that sinks the outer ring into the canvas. Full
// width, as in the Figma.
//
// Everything is placed in cqw of the frame (px ÷ 12.8), so the wall scales
// as one piece. Each tile is the inside of its Figma square (the black frame
// is the canvas showing between photos, so the light page gets white gaps),
// and only the part of it inside the frame carries a photo.
//
// Motion ("Results wall" in globals.css), a pinned scroll scene: the frame
// sticks, centred in the viewport, for 160svh of scroll, and over that
// stretch the wall zooms in on its middle tiles while first the columns
// part and settle (first and third down, second and fourth up), then the
// rows slide (top and bottom to the right, middle to the left). Rows and
// columns move as whole units and one after the other, so tiles slide past
// one another and never overlap (see the keyframes). Each
// layer owns one transform: wall (zoom) → row (x) → tile (y) → photo (a
// slow push in) → breathing (its own clock) → <img> (hover lean).
// Without scroll-driven animations, or with reduced motion, there is no pin
// and the wall simply sits at rest.
const FRAME_W = 1280
const FRAME_H = 577
const TILE = 315.15
const RADIUS = 55.47
// Distance between neighbouring squares' origins in the Figma.
const PITCH = 330.28

const cq = (px: number) => `${px / (FRAME_W / 100)}cqw`

export default function ResultsWall({ tiles, alt, className }: { tiles: WallTile[]; alt: string; className?: string }) {
    // Group the tiles into the Figma's rows; each tile also knows its column.
    const rows: { tile: WallTile; index: number; col: number }[][] = []
    tiles.forEach((tile, index) => {
        const row = Math.round((tile.y - tiles[0].y) / PITCH)
        const col = Math.round((tile.x - tiles[0].x) / PITCH)
        ;(rows[row] ??= []).push({ tile, index, col })
    })

    return (
        <div className={cn("pf-wall-track", className)}>
            <div data-reveal="fade" role="img" aria-label={alt} className="pf-wall-frame @container relative aspect-1280/577 overflow-hidden bg-pf-canvas">
                <div className="pf-wall-zoom absolute inset-0">
                    {rows.map((row, r) => (
                        <div key={r} data-dir={r % 2 ? "left" : "right"} className="pf-wall-row absolute inset-0">
                            {row.map(({ tile, index, col }) => {
                                const x = tile.x + tile.border
                                const y = tile.y + tile.border
                                const size = TILE - 2 * tile.border
                                // The photo's share of the tile: clipped to the frame.
                                const left = Math.max(0, x) - x
                                const top = Math.max(0, y) - y
                                const right = Math.min(FRAME_W, x + size) - x
                                const bottom = Math.min(FRAME_H, y + size) - y
                                const breathe = {
                                    "--breathe-duration": `${9 + (index % 4) * 1.6}s`,
                                    "--breathe-delay": `${-(index * 2.7) % 11}s`,
                                } as CSSProperties
                                return (
                                    <div
                                        key={tile.image.src}
                                        data-dir={col % 2 ? "up" : "down"}
                                        className="pf-wall-col group absolute overflow-hidden"
                                        style={{ left: cq(x), top: cq(y), width: cq(size), height: cq(size), borderRadius: cq(RADIUS - tile.border) }}
                                    >
                                        <div className="pf-wall-photo absolute" style={{ left: cq(left), top: cq(top), width: cq(right - left), height: cq(bottom - top) }}>
                                            <div className="pf-wall-breathe absolute inset-0" style={breathe}>
                                                <Image
                                                    src={tile.image.src}
                                                    alt=""
                                                    fill
                                                    quality={90}
                                                    sizes="(min-width: 1280px) 25vw, 40vw"
                                                    className="object-cover transition-transform duration-700 ease-(--ease-pf) group-hover:scale-[1.06]"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    ))}
                </div>

                {/* The Figma's "Ellipse 1": 2730 × 896, clear in the middle and the
                    canvas colour from 65% out. It stays put while the wall moves,
                    so tiles slide in and out of the dark rather than the edges. */}
                <div
                    aria-hidden
                    className="pf-wall-vignette pointer-events-none absolute left-1/2 -translate-x-1/2"
                    style={{ width: cq(2730), height: cq(896), top: `calc(50% - ${cq(448)} - ${cq(12.16)})` }}
                />
            </div>
        </div>
    )
}
