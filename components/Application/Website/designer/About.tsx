import { ArrowRightIcon } from "lucide-react"
import Emphasis from "@/components/Application/Website/portfolio/Emphasis"
import Section, { CARD } from "@/components/Application/Website/portfolio/Section"
import { DESIGNER_CONTENT } from "@/lib/content/designer"
import { cn } from "@/lib/utils"
import Portrait from "./Portrait"

const { about, profile } = DESIGNER_CONTENT

// Section 8 ("About"): portrait beside a two-tone paragraph and the career
// path as tags joined by arrows, in one 1180 × 470 card (64px padding).
export default function About() {
    return (
        <Section id="about" aria-labelledby="about-title">
            <div className={cn(CARD, "flex flex-col gap-8 p-6 sm:p-10 md:flex-row md:items-center md:gap-12 lg:gap-16 lg:p-16")}>
                <Portrait
                    image={about.portrait}
                    name={profile.name}
                    sizes="(min-width: 768px) 300px, 90vw"
                    className="aspect-300/340 w-full max-w-[300px] rounded-3xl md:w-[260px] lg:w-[300px]"
                />

                <div className="flex min-w-0 flex-1 flex-col gap-6 sm:gap-7">
                    <h2 id="about-title" className="text-lg leading-[1.45] font-medium tracking-[-0.015em] text-pf-lilac sm:text-xl">
                        {about.label}
                    </h2>
                    <p className="max-w-[680px] text-[clamp(1.375rem,2.5vw,2rem)] leading-[1.28] tracking-[-0.02em] text-pf-subtle">
                        <Emphasis text={about.text} />
                    </p>
                    <ol aria-label="Career path" className="flex flex-wrap items-center gap-3">
                        {profile.path.map((step, index) => (
                            <li key={step} className="flex items-center gap-3">
                                {index > 0 && <ArrowRightIcon aria-hidden className="size-4 text-pf-subtle" />}
                                <span className="flex h-9 items-center rounded-full border border-pf-line bg-pf-pill px-[18px] text-sm leading-[1.45] text-pf-soft">{step}</span>
                            </li>
                        ))}
                    </ol>
                </div>
            </div>
        </Section>
    )
}
