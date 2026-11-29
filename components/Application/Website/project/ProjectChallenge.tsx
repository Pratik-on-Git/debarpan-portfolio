import RevealLines from "@/components/Application/Website/portfolio/RevealLines"
import { PAGE_FRAME, SECTION_BAND } from "@/components/Application/Website/portfolio/Section"
import { DISPLAY_TITLE, EYEBROW, SECTION_LEAD } from "@/components/Application/Website/portfolio/SectionHeader"
import SpotlightGroup from "@/components/Application/Website/portfolio/SpotlightGroup"
import type { CaseStudy } from "@/lib/content/projects"
import { revealDelay, STAGGER_MS } from "@/lib/motion"
import { cn } from "@/lib/utils"

// "The challenge": eyebrow, 64px headline and a 24px lead (760px column),
// then three equal problem cards 8px apart, 64px below — #121212, 24px
// radius, a lilac number, a 28px title that runs blue → white, and the
// problem in 18px grey.
//
// Motion: headline lines rise, the lead follows, the cards fade up left to
// right; under the pointer a card's hairline brightens and a faint glow
// follows the cursor.
export default function ProjectChallenge({ challenge }: { challenge: CaseStudy["challenge"] }) {
    return (
        <section id="challenge" aria-labelledby="challenge-title" className={cn(PAGE_FRAME, SECTION_BAND)}>
            <div className="flex max-w-[760px] flex-col gap-4 sm:gap-6">
                <p data-reveal="up" className={EYEBROW}>
                    {challenge.eyebrow}
                </p>
                <RevealLines id="challenge-title" lines={[challenge.title]} style={revealDelay(80)} className={DISPLAY_TITLE} />
                <p data-reveal="up" style={revealDelay(220)} className={cn(SECTION_LEAD, "text-pretty")}>
                    {challenge.lead}
                </p>
            </div>

            <SpotlightGroup as="ol" className="mt-12 grid gap-2 sm:mt-16 md:grid-cols-3">
                {challenge.problems.map((problem, index) => (
                    <li key={problem.title} data-reveal="up" style={revealDelay(index * STAGGER_MS)} className="flex">
                        <div data-spotlight="" className="flex w-full flex-col gap-4 rounded-3xl border border-pf-line bg-pf-card px-8 pt-8 pb-10 sm:px-10 sm:pt-10 sm:pb-12">
                            <span className="text-xl leading-[1.45] font-medium tracking-[-0.015em] text-pf-lilac">{String(index + 1).padStart(2, "0")}</span>
                            <h3 className="w-fit bg-[linear-gradient(91deg,#667CFF_1%,#FFFFFF_100%)] bg-clip-text text-[clamp(1.5rem,2.2vw,1.75rem)] leading-[1.25] font-medium tracking-[-0.02em] text-transparent">
                                {problem.title}
                            </h3>
                            <p className="max-w-[300px] text-base leading-[1.45] tracking-[-0.015em] text-pf-muted sm:text-lg">{problem.text}</p>
                        </div>
                    </li>
                ))}
            </SpotlightGroup>
        </section>
    )
}
