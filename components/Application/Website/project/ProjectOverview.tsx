import Emphasis from "@/components/Application/Website/portfolio/Emphasis"
import RevealLines from "@/components/Application/Website/portfolio/RevealLines"
import { PAGE_FRAME, SECTION_BAND } from "@/components/Application/Website/portfolio/Section"
import { BODY_XL, EYEBROW } from "@/components/Application/Website/portfolio/SectionHeader"
import type { CaseStudy, StudyPalette } from "@/lib/content/projects"
import { revealDelay, STAGGER_MS } from "@/lib/motion"
import { cn } from "@/lib/utils"

// "Overview": a 506px title column — eyebrow over a 64px headline in the
// project's colour (amber, and Tata Tiscon's ember: the design's 100°
// white → #FF9D00; green: Flexworx's 95° white → #0E4819; blue: Gridline's
// 106° lavender → #2345AB) — beside three
// 32px paragraphs, 50px apart, with their key phrases in white.
//
// The gradient is painted per line (each line spans the full column), so the
// lines can rise out of their masks without breaking the text clip.
const TITLE_TINT: Record<StudyPalette, string> = {
    amber: "pf-text-gradient-overview",
    green: "pf-text-gradient-overview-green",
    ember: "pf-text-gradient-overview",
    blue: "pf-text-gradient-overview-blue",
}

export default function ProjectOverview({ overview, palette = "amber" }: { overview: CaseStudy["overview"]; palette?: StudyPalette }) {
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
                        lineClassName={cn(TITLE_TINT[palette], "pb-[0.06em]")}
                        className="text-[clamp(2.5rem,5vw,4rem)] leading-none font-medium tracking-[-0.03em]"
                    />
                </div>
                <div className="flex flex-col gap-8 lg:justify-end lg:gap-[50px]">
                    {overview.paragraphs.map((paragraph, index) => (
                        <p key={paragraph} data-reveal="up" style={revealDelay(160 + index * STAGGER_MS)} className={cn(BODY_XL, "text-pretty", overview.tracking === "normal" && "tracking-normal")}>
                            <Emphasis text={paragraph} />
                        </p>
                    ))}
                </div>
            </div>
        </section>
    )
}
