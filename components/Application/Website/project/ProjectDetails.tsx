import RevealLines from "@/components/Application/Website/portfolio/RevealLines"
import { PAGE_FRAME, SECTION_BAND } from "@/components/Application/Website/portfolio/Section"
import { DISPLAY_TITLE, EYEBROW } from "@/components/Application/Website/portfolio/SectionHeader"
import type { CaseStudy } from "@/lib/content/projects"
import { revealDelay } from "@/lib/motion"
import { cn } from "@/lib/utils"

// "Campaign Details" (Gridline Film Festival, between Overview and Key
// screens): eyebrow and 64px headline, then a 1180px table 50px below — one
// 74px row per fact between full-width hairlines, the label in 24px grey on
// the left (50px in) and its value in 24px ink flush right (50px in). Phones
// stack the value under its label.
//
// Motion: the headline rises; the top hairline draws in from the left and
// the rows fade up one after another. Hovering a row brightens its label, so the
// eye can follow it across the gap to its value.
export default function ProjectDetails({ details }: { details: NonNullable<CaseStudy["details"]> }) {
    return (
        <section aria-labelledby="details-title" className={cn(PAGE_FRAME, SECTION_BAND)}>
            <div className="flex flex-col gap-4 sm:gap-6">
                <p data-reveal="up" className={EYEBROW}>
                    {details.eyebrow}
                </p>
                <RevealLines id="details-title" lines={[details.title]} style={revealDelay(80)} className={DISPLAY_TITLE} />
            </div>

            {/* The top hairline draws in; each row carries its own bottom one (a
                <dl> group may only hold its <dt> and <dd>). */}
            <div data-reveal="draw" className="mt-10 h-px bg-pf-line sm:mt-[50px]" />
            <dl>
                {details.rows.map((row, index) => (
                    <div
                        key={row.label}
                        data-reveal="up"
                        style={revealDelay(80 + index * 60)}
                        className="group flex flex-col gap-1.5 border-b border-pf-line py-4 text-[clamp(1.125rem,1.9vw,1.5rem)] leading-[1.08] tracking-[-0.03em] sm:flex-row sm:items-center sm:justify-between sm:gap-[50px] sm:px-6 sm:py-6 lg:px-[50px]"
                    >
                        <dt className="shrink-0 text-pf-subtle transition-colors duration-300 ease-(--ease-pf) group-hover:text-pf-ink">{row.label}</dt>
                        <dd className="text-pretty text-pf-ink sm:text-right">{row.value}</dd>
                    </div>
                ))}
            </dl>
        </section>
    )
}
