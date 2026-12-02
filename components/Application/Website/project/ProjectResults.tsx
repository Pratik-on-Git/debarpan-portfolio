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
// Tiscon: ink → molten orange → ink; Gridline: ink → festival blue → ink), then
// a full-bleed picture (1280 × 577) that dissolves into black at its edges,
// 72px below. Flexworx composes that dissolve live over its source image,
// preserving the Figma crop rather than relying on a flattened export.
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
    blue: "pf-text-gradient-results-blue",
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

            {results.wall ? (
                // Full width, as in its Figma frame, and pinned while it plays.
                <ResultsWall tiles={results.wall} alt={results.image.alt} className="mt-12 sm:mt-[72px]" />
            ) : results.presentation === "vignette" ? (
                <div data-reveal="fade" style={revealDelay(150)} className="pf-results-frame relative mt-12 w-full aspect-1280/577 overflow-hidden sm:mt-[72px]">
                    {/* Figma: source 1381 × 817 at (-51, -133) inside a
                        1280 × 577 frame. Percentages retain that crop at every
                        frame width; the larger ellipse supplies the black falloff. */}
                    <div className="pf-results-source pf-parallax">
                        <Image src={results.image.src} alt={results.image.alt} fill quality={90} sizes="(min-width: 1280px) 1280px, 100vw" className="object-cover" />
                    </div>
                    <div aria-hidden className="pf-results-vignette" />
                </div>
            ) : results.presentation === "wide" ? (
                // Full-bleed, no 1280 cap (Tata Tiscon's Central Vista
                // chamber): the clean photo covers the whole frame, then the
                // Figma's bottom fade and radial ellipse are laid over it — both
                // dissolving into the canvas, so the vignette reads the same in
                // light and dark (the "ellipse, dynamic end to end" the design
                // asks for). The cover layer is 10% taller than the frame so
                // the ±5% drift never shows an edge.
                <div data-reveal="fade" style={revealDelay(150)} className="pf-results-frame relative mt-12 w-full aspect-1280/577 overflow-hidden sm:mt-[72px]">
                    <div className="pf-parallax absolute inset-x-0 -inset-y-[10%]">
                        <Image src={results.image.src} alt={results.image.alt} fill quality={90} sizes="100vw" className="object-cover" />
                    </div>
                    <div aria-hidden className="pf-results-wide-fade" />
                    <div aria-hidden className="pf-results-wide-vignette" />
                </div>
            ) : (
                <div data-reveal="fade" style={revealDelay(150)} className="relative mx-auto mt-12 aspect-1280/577 max-w-[1280px] overflow-hidden sm:mt-[72px]">
                    {/* 16% taller than the frame and contained, so the drift (±5%) never
                        shows an edge and the wall is exactly 1:1 mid-scroll. Its own
                        edges already fade to black; on the light page `pf-fade-edges`
                        (globals.css) dissolves them into the canvas instead. The mask
                        sits on this inner layer, not the frame, because the frame's
                        `data-reveal` owns its opacity. */}
                    <div className="pf-parallax pf-fade-edges absolute inset-x-0 -inset-y-[8%]">
                        <Image src={results.image.src} alt={results.image.alt} fill quality={90} sizes="(min-width: 1280px) 1280px, 100vw" className="object-contain" />
                    </div>
                </div>
            )}
        </section>
    )
}
