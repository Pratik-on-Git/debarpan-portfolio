import Emphasis from "@/components/Application/Website/portfolio/Emphasis"
import RevealLines from "@/components/Application/Website/portfolio/RevealLines"
import { PAGE_FRAME } from "@/components/Application/Website/portfolio/Section"
import { EYEBROW, SECTION_LEAD, SECTION_TITLE } from "@/components/Application/Website/portfolio/SectionHeader"
import { DESIGNER_CONTENT } from "@/lib/content/designer"
import { revealDelay, STAGGER_MS } from "@/lib/motion"
import { cn } from "@/lib/utils"
import Artwork from "./Artwork"

const { process } = DESIGNER_CONTENT

// Section 4 ("Process"): eyebrow and "Every Move. / Matters." (orange) on the
// left, a 500px lead with orange highlights on the right, both top-aligned;
// 72px below, the four steps spread across the 1180px row — a 264px halftone
// tile (15px radius), an uppercase title 15px under it and a line of copy.
//
// Motion: the headline rises line by line and the lead fades up beside it;
// the steps follow left to right. Each tile's artwork is drawn in particles
// (particles/, ported from MRIGAVEX's matching steps) that assemble as it comes
// into view and keep moving, each step its own way: Diagnose scans in from the top
// and focuses on the diamond, Design winds round its square, Deliver drives left
// to right, Sustain breathes. The cursor plays with them (a lens, bending arms,
// ripples, a clear halo) and a tap sends out a ring. A tile without particles
// falls back to a slow push into its artwork (a 1.2s ease-out zoom) on hover:
// zooming a particle canvas would resample its pixel-sharp dots.
export default function Process() {
    return (
        // Bottom padding is 15px on desktop, not the band's 75: the Figma frame
        // is fixed at 712.85px and its content overflows it by 60px, so the
        // CTA sits that much closer in the design than the padding suggests.
        <section id="process" aria-labelledby="process-title" className="pt-12 pb-12 sm:pt-16 sm:pb-16 lg:pt-[75px] lg:pb-[15px]">
            <div className={PAGE_FRAME}>
                <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between md:gap-12">
                    <div className="flex shrink-0 flex-col gap-4 sm:gap-6">
                        <p data-reveal="up" className={EYEBROW}>
                            {process.eyebrow}
                        </p>
                        <RevealLines
                            id="process-title"
                            lines={[process.title, <span key="accent" className="text-pf-orange">{process.accent}</span>]}
                            style={revealDelay(80)}
                            className={SECTION_TITLE}
                        />
                    </div>
                    <p data-reveal="up" style={revealDelay(240)} className={cn(SECTION_LEAD, "max-w-[500px] text-pretty text-pf-subtle md:leading-[1.29]")}>
                        <Emphasis text={process.intro} tone="orange" />
                    </p>
                </div>

                <ol className="mt-12 grid grid-cols-1 gap-x-[42px] gap-y-12 sm:mt-[72px] sm:grid-cols-2 lg:grid-cols-4">
                    {process.steps.map((step, index) => (
                        <li key={step.id} data-reveal="up" style={revealDelay(index * STAGGER_MS)}>
                            <div className="group flex flex-col">
                                <div className="pf-smooth aspect-square w-full overflow-hidden rounded-[15px]">
                                    <Artwork
                                        art={step.art}
                                        id={`process-${step.id}`}
                                        sizes="(min-width: 1024px) 264px, (min-width: 640px) 45vw, 100vw"
                                        className={cn("size-full", !step.art.particles && "transition-[scale] duration-[1200ms] ease-(--ease-pf) group-hover:scale-[1.06]")}
                                    />
                                </div>
                                <h3 className="mt-[15px] text-[23px] leading-none font-semibold tracking-[-0.025em] text-pf-ink uppercase">{step.title}</h3>
                                <p className="mt-[23px] text-lg leading-[1.33] text-pf-strong">{step.text}</p>
                            </div>
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    )
}
