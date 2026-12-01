import Emphasis from "@/components/Application/Website/portfolio/Emphasis"
import RevealLines from "@/components/Application/Website/portfolio/RevealLines"
import { PAGE_FRAME } from "@/components/Application/Website/portfolio/Section"
import { BODY_XL, EYEBROW, SECTION_TITLE } from "@/components/Application/Website/portfolio/SectionHeader"
import type { CaseStudy } from "@/lib/content/projects"
import { revealDelay } from "@/lib/motion"
import { cn } from "@/lib/utils"

// "Reflection": a 400px title column (eyebrow over a 52px Regular title)
// and, on the right, a 680px column of paragraphs in the large two-tone
// style, one blank line apart (the gap is 1lh of the 32px text).
export default function ProjectReflection({ reflection }: { reflection: CaseStudy["reflection"] }) {
    return (
        <section aria-labelledby="reflection-title" className={cn(PAGE_FRAME, "pt-24 sm:pt-32 lg:pt-40")}>
            <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
                <div className="flex shrink-0 flex-col gap-5 lg:w-[400px]">
                    <p data-reveal="up" className={EYEBROW}>
                        {reflection.eyebrow}
                    </p>
                    <RevealLines id="reflection-title" lines={[reflection.title]} style={revealDelay(80)} className={SECTION_TITLE} />
                </div>
                <div data-reveal="up" style={revealDelay(200)} className={cn(BODY_XL, "flex max-w-[680px] flex-col gap-[1lh] text-pretty")}>
                    {reflection.paragraphs.map((paragraph) => (
                        <p key={paragraph}>
                            <Emphasis text={paragraph} />
                        </p>
                    ))}
                </div>
            </div>
        </section>
    )
}
