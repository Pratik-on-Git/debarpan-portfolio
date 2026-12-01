import Emphasis from "@/components/Application/Website/portfolio/Emphasis"
import LiveDot from "@/components/Application/Website/portfolio/LiveDot"
import RevealLines from "@/components/Application/Website/portfolio/RevealLines"
import RollingNumber from "@/components/Application/Website/portfolio/RollingNumber"
import { PAGE_FRAME, SECTION_BAND } from "@/components/Application/Website/portfolio/Section"
import { EYEBROW, SECTION_LEAD, SECTION_TITLE } from "@/components/Application/Website/portfolio/SectionHeader"
import { DESIGNER_CONTENT } from "@/lib/content/designer"
import { revealDelay, STAGGER_MS } from "@/lib/motion"
import { cn } from "@/lib/utils"

const { experienceStats } = DESIGNER_CONTENT

// Section 2 ("Experience"): eyebrow, two-line headline and a lead with the
// key phrases in orange (760px column), then four figures in 265px columns
// 40px apart, 72px below. Figures are 88px Medium white; the last one
// carries a pulsing green "live" dot.
//
// Motion: the headline lines rise out of their masks, the lead follows, then
// each figure fades up a beat after the previous one and its digits roll
// into place like an odometer.
export default function ExperienceStats() {
    return (
        <section id="experience" aria-labelledby="experience-title" className={SECTION_BAND}>
            <div className={PAGE_FRAME}>
                <div className="flex max-w-[760px] flex-col gap-4 sm:gap-6">
                    <p data-reveal="up" className={EYEBROW}>
                        {experienceStats.eyebrow}
                    </p>
                    <RevealLines id="experience-title" lines={experienceStats.title} style={revealDelay(80)} className={SECTION_TITLE} />
                    <p data-reveal="up" style={revealDelay(240)} className={cn(SECTION_LEAD, "text-pretty text-pf-subtle")}>
                        <Emphasis text={experienceStats.intro} tone="orange" />
                    </p>
                </div>

                <dl className="mt-12 grid grid-cols-2 gap-x-6 gap-y-10 sm:mt-[72px] lg:grid-cols-4 lg:gap-10">
                    {experienceStats.stats.map((stat, index) => (
                        // dt/dd order: the label names the figure for screen readers;
                        // visually the figure leads (flex-col-reverse; justify-end
                        // packs the pair at the top of the row).
                        <div key={stat.label} data-reveal="up" style={revealDelay(index * STAGGER_MS)} className="flex flex-col-reverse justify-end gap-2">
                            <dt className="max-w-[240px] text-base leading-[1.45] tracking-[-0.015em] text-pf-muted sm:text-lg">{stat.label}</dt>
                            <dd className="flex items-center gap-2 text-[clamp(3.5rem,6.9vw,5.5rem)] leading-none font-medium tracking-[-0.04em] text-pf-strong">
                                <RollingNumber value={stat.value} />
                                {stat.live && <LiveDot />}
                            </dd>
                        </div>
                    ))}
                </dl>
            </div>
        </section>
    )
}
