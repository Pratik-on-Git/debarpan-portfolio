import type { ReactNode } from "react"
import Image from "next/image"
import type { ImageAsset } from "@/lib/content/designer"
import { revealDelay } from "@/lib/motion"
import LaptopVisit from "./LaptopVisit"

// The design's "MacBook Air" (1180 × 767): a 4px cream bezel with a 50px
// radius, the camera notch hanging from the top edge (176 × 36, 16px lower
// corners) and the live website filling the screen. Sizes are in cqw of
// the frame (px ÷ 11.8), so the whole device scales as one piece instead of
// thickening its bezel on a phone. The cream is a material, like the other
// device frames, so it stays cream on the light page (with a hairline so
// the edge still reads on white).
//
// `children` replaces the screenshot with a page rebuilt in markup
// (FlexworxHome), filling the screen under the notch. `site` (the project's
// live website, when it has a URL) adds the hover "Visit Website" overlay
// (LaptopVisit) over the screen, under the notch.
//
// Motion: the laptop lifts in with the scroll reveal and the screenshot
// settles from 108% into the screen.
export default function LaptopFrame({ image, site, children }: { image: ImageAsset; site?: { name: string; href: string }; children?: ReactNode }) {
    return (
        <div data-reveal="lift" style={revealDelay(120)} className="@container">
            <div className="relative aspect-1180/767 overflow-hidden rounded-[4.24cqw] border-[max(2px,0.34cqw)] border-pf-accent-ink bg-black pf-light:ring-1 pf-light:ring-(--pf-ring)">
                {children ?? (
                    <div className="pf-settle absolute inset-0">
                        <Image src={image.src} alt={image.alt} fill sizes="(min-width: 1280px) 1172px, calc(100vw - 32px)" className="object-cover" />
                    </div>
                )}
                {site?.href && <LaptopVisit href={site.href} name={site.name} />}
                {/* Figma hangs the notch from the frame's outer edge, so it
                    starts on the bezel, not inside it. */}
                <span aria-hidden className="absolute top-[calc(-1*max(2px,0.34cqw))] left-1/2 z-10 h-[3.05cqw] w-[14.92cqw] -translate-x-1/2 rounded-b-[1.36cqw] bg-pf-accent-ink" />
            </div>
        </div>
    )
}
