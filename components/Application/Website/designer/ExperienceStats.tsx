import Emphasis from "@/components/Application/Website/portfolio/Emphasis"
import Section from "@/components/Application/Website/portfolio/Section"
import { DISPLAY_TITLE, SECTION_LEAD } from "@/components/Application/Website/portfolio/SectionHeader"
import { DESIGNER_CONTENT } from "@/lib/content/designer"
import { cn } from "@/lib/utils"

const { experienceStats } = DESIGNER_CONTENT

// Section 5 ("Experience"): two-line headline, a two-tone lead and four
// figures in the blue → violet gradient.
export default function ExperienceStats() {
    return (
        <Section aria-labelledby="experience-title">
            <div className="flex max-w-[760px] flex-col gap-4 sm:gap-6">
                <p className="text-lg leading-[1.45] font-medium tracking-[-0.015em] text-pf-lilac sm:text-xl">{experienceStats.eyebrow}</p>
                <h2 id="experience-title" className={DISPLAY_TITLE}>
                    {experienceStats.title.map((line) => (
                        <span key={line} className="block">
                            {line}
                        </span>
                    ))}
                </h2>
                <p className={cn(SECTION_LEAD, "text-pf-subtle")}>
                    <Emphasis text={experienceStats.intro} />
                </p>
            </div>

            <dl className="mt-12 grid grid-cols-2 gap-x-6 gap-y-10 sm:mt-[72px] lg:grid-cols-4 lg:gap-10">
                {experienceStats.stats.map((stat) => (
                    // dt/dd order: the label names the figure for screen readers;
                    // visually the figure leads (flex-col-reverse; justify-end
                    // packs the pair at the top of the row).
                    <div key={stat.label} className="flex flex-col-reverse justify-end gap-2">
                        <dt className="max-w-[240px] text-base leading-[1.45] tracking-[-0.015em] text-pf-muted sm:text-lg">{stat.label}</dt>
                        <dd className="pb-[0.04em] text-[clamp(3.5rem,6.9vw,5.5rem)] leading-none font-medium tracking-[-0.04em] pf-text-gradient">{stat.value}</dd>
                    </div>
                ))}
            </dl>
        </Section>
    )
}
