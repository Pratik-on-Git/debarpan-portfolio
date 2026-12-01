import Image from "next/image"
import RevealLines from "@/components/Application/Website/portfolio/RevealLines"
import { PAGE_FRAME } from "@/components/Application/Website/portfolio/Section"
import { DISPLAY_TITLE, EYEBROW } from "@/components/Application/Website/portfolio/SectionHeader"
import type { CaseStudy, StudyPalette } from "@/lib/content/projects"
import { revealDelay } from "@/lib/motion"
import { cn } from "@/lib/utils"
import ResultsWall from "./ResultsWall"

// "Results": centred eyebrow and a 64px headline that glows in the project's
// colour in the middle (ink → amber → ink; Flexworx: ink → sage → ink; Tata
// Tiscon: ink → molten orange → ink), then
// a full-bleed picture (1280 × 577) that dissolves into black at its edges,
// 72px below.
//
// Motion: the headline rises; the picture fades in and drifts slowly against
// the scroll (scroll-linked, where supported), so it reads as a place you
// pass rather than a flat picture. The edge fade is baked into each image
// (see the studies' results.webp / results-alcove.webp), not drawn in CSS.
// A study with a `wall` (Hibiscus District) shows its live photo wall in the
// same frame instead (ResultsWall.tsx), which brings its own zoom.
const TITLE_TINT: Record<StudyPalette, string> = {
    amber: "pf-text-gradient-results",
    green: "pf-text-gradient-results-green",
    ember: "pf-text-gradient-results-ember",
}

export default function ProjectResults({ results, palette = "amber" }: { results: CaseStudy["results"]; palette?: StudyPalette }) {
    return (
        <section id="results" aria-labelledby="results-title" className="pt-24 sm:pt-32 lg:pt-[180px]">
            <div className={cn(PAGE_FRAME, "flex flex-col items-center gap-4 text-center sm:gap-6")}>
                <p data-reveal="up" className={EYEBROW}>
                    {results.eyebrow}
                </p>
                <RevealLines
                    id="results-title"
                    lines={[results.title]}
                    style={revealDelay(80)}
                    lineClassName={cn(TITLE_TINT[palette], "mx-auto w-fit pb-[0.06em]")}
                    className={cn(DISPLAY_TITLE, "leading-[1.08] text-balance")}
                />
            </div>

            <div data-reveal="fade" style={revealDelay(150)} className={cn("relative mx-auto mt-12 aspect-1280/577 overflow-hidden sm:mt-[72px]", !results.wall && "max-w-[1280px]")}>
                {/* A wall runs the full width, as in its Figma frame: it is
                    placed in cqw, so the whole composition scales with the
                    viewport. A photo keeps its 1280px export width. */}
                {/* 16% taller than the frame and contained, so the drift (±5%) never
                    shows an edge and the wall is exactly 1:1 mid-scroll. Its own
                    edges already fade to black; on the light page `pf-fade-edges`
                    (globals.css) dissolves them into the canvas instead. The mask
                    sits on this inner layer, not the frame, because the frame's
                    `data-reveal` owns its opacity. */}
                {results.wall ? (
                    <ResultsWall tiles={results.wall} alt={results.image.alt} />
                ) : (
                    <div className="pf-parallax pf-fade-edges absolute inset-x-0 -inset-y-[8%]">
                        <Image src={results.image.src} alt={results.image.alt} fill quality={90} sizes="(min-width: 1280px) 1280px, 100vw" className="object-contain" />
                    </div>
                )}
            </div>
        </section>
    )
}
