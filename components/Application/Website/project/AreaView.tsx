import Image from "next/image"
import type { Feature } from "@/lib/content/projects"

type AreaVisual = Extract<Feature["visual"], { kind: "area" }>

// A screen with an area of it marked out (Hibiscus District's "Loopin'
// Area"): the phone picture on the card's light ground, and over it the
// design's selection — 69% black, white hatching at 45° and a dashed
// #B9C6DE outline (15px dashes, 11px gaps, as in the export) — drawn in code
// so it stays crisp at any size. Everything is in cqw of the 580px card
// (px ÷ 5.8), so it scales as one piece; the area runs off the card's
// bottom, as in the design.
//
// Motion (globals.css, "Marked area"): once the card has revealed, the
// selection wipes down over the screen as if being dragged out, then its
// dashes march and its hatching drifts slowly, like a live selection. With
// reduced motion it is simply there.
const cq = (px: number) => `${px / 5.8}cqw`
const STROKE = 2.41

export default function AreaView({ visual }: { visual: AreaVisual }) {
    const { image, at, area } = visual
    return (
        <div className="pf-area-ground absolute inset-0 overflow-clip">
            {/* Phone and selection settle together, so they never part. */}
            <div className="pf-settle absolute inset-0">
                <div className="absolute" style={{ left: cq(at.x), top: cq(at.y), width: cq(image.width), height: cq(image.height) }}>
                    <Image src={image.src} alt={image.alt} fill sizes="(min-width: 1280px) 510px, (min-width: 768px) 40vw, 88vw" className="object-contain" />
                </div>

                <div aria-hidden className="pf-area absolute" style={{ left: cq(area.x), top: cq(area.y), width: cq(area.width), height: cq(area.height) }}>
                    <div className="absolute inset-0 overflow-hidden bg-black/69" style={{ borderRadius: cq(area.radius) }}>
                        {/* One hatch step wider than the area, so sliding it by a
                            step loops without a seam. */}
                        <div className="pf-area-hatch absolute inset-y-0 right-0 -left-[calc(100cqw*39.7/580)]" />
                    </div>
                    <svg viewBox={`0 0 ${area.width} ${area.height}`} className="absolute inset-0 size-full overflow-visible">
                        <rect
                            className="pf-area-dash"
                            x={STROKE / 2}
                            y={STROKE / 2}
                            width={area.width - STROKE}
                            height={area.height - STROKE}
                            rx={area.radius - STROKE / 2}
                            fill="none"
                            stroke="#B9C6DE"
                            strokeWidth={STROKE}
                            strokeDasharray="15 11"
                        />
                    </svg>
                </div>
            </div>
        </div>
    )
}
