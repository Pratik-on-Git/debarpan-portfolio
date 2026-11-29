import Emphasis from "@/components/Application/Website/portfolio/Emphasis"
import RevealLines from "@/components/Application/Website/portfolio/RevealLines"
import { PAGE_FRAME, SECTION_BAND } from "@/components/Application/Website/portfolio/Section"
import { BODY_XL, EYEBROW } from "@/components/Application/Website/portfolio/SectionHeader"
import type { CaseStudy } from "@/lib/content/projects"
import { revealDelay, STAGGER_MS } from "@/lib/motion"
import { cn } from "@/lib/utils"

// "Overview": a 506px title column — eyebrow over a 64px headline that warms
// from near-white into orange (the design's 100° white → #FF9D00 gradient) —
// beside three 32px paragraphs, 50px apart, with their key phrases in white.
//
// The gradient is painted per line (each line spans the full column), so the
// lines can rise out of their masks without breaking the text clip.
export default function ProjectOverview({ overview }: { overview: CaseStudy["overview"] }) {
    return (
        <section id="overview" aria-labelledby="overview-title" className={cn(PAGE_FRAME, SECTION_BAND)}>
            <div className="grid gap-10 lg:grid-cols-[506fr_624fr] lg:gap-[50px]">
                <div className="flex flex-col gap-5">
                    <p data-reveal="up" className={EYEBROW}>
                        {overview.eyebrow}
                    </p>
                    <RevealLines
                        id="overview-title"
                        lines={overview.title}
                        style={revealDelay(80)}
                        lineClassName="bg-[linear-gradient(100deg,#F1F3FF_0%,#FF9D00_103%,#885BFF_114%)] bg-clip-text pb-[0.06em] text-transparent"
                        className="text-[clamp(2.5rem,5vw,4rem)] leading-none font-medium tracking-[-0.03em]"
                    />
                </div>
                <div className="flex flex-col gap-8 lg:justify-end lg:gap-[50px]">
                    {overview.paragraphs.map((paragraph, index) => (
                        <p key={paragraph} data-reveal="up" style={revealDelay(160 + index * STAGGER_MS)} className={cn(BODY_XL, "text-pretty")}>
                            <Emphasis text={paragraph} />
                        </p>
                    ))}
                </div>
            </div>
        </section>
    )
}
