import Emphasis from "@/components/Application/Website/portfolio/Emphasis"
import RevealLines from "@/components/Application/Website/portfolio/RevealLines"
import { PAGE_FRAME } from "@/components/Application/Website/portfolio/Section"
import { BODY_XL, EYEBROW, SECTION_TITLE } from "@/components/Application/Website/portfolio/SectionHeader"
import type { CaseStudy } from "@/lib/content/projects"
import { revealDelay } from "@/lib/motion"
import { cn } from "@/lib/utils"

// "Reflection": a 400px title column (eyebrow over a 52px Regular title)
// and, on the right, one 680px paragraph in the large two-tone style.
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
                <p data-reveal="up" style={revealDelay(200)} className={cn(BODY_XL, "max-w-[680px] text-pretty")}>
                    <Emphasis text={reflection.text} />
                </p>
            </div>
        </section>
    )
}
