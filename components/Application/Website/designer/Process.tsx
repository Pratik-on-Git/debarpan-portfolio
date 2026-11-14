import Section from "@/components/Application/Website/portfolio/Section"
import { DESIGNER_CONTENT } from "@/lib/content/designer"
import Artwork from "./Artwork"

const { process } = DESIGNER_CONTENT

// Section 7 ("Process"): "Every Move / Matters." beside a short paragraph,
// then the four steps — a halftone tile, an uppercase title and a line of
// copy each.
export default function Process() {
    return (
        <Section id="process" aria-labelledby="process-title">
            <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between md:gap-12">
                <h2 id="process-title" className="shrink-0 text-[clamp(2.25rem,4.06vw,3.25rem)] font-normal tracking-[-0.03em] text-white">
                    <span className="block leading-[1.15]">{process.title}</span>
                    <span className="block leading-[1.05] tracking-[-0.025em] text-pf-lilac">{process.accent}</span>
                </h2>
                <p className="max-w-[500px] text-lg leading-[1.3] tracking-[-0.015em] text-pf-subtle md:mt-2 md:text-xl">{process.intro}</p>
            </div>

            <ol className="mt-12 grid grid-cols-1 gap-x-[42px] gap-y-12 sm:mt-[72px] sm:grid-cols-2 lg:grid-cols-4">
                {process.steps.map((step) => (
                    <li key={step.id} className="flex flex-col">
                        <Artwork art={step.art} id={`process-${step.id}`} sizes="(min-width: 1024px) 264px, (min-width: 640px) 45vw, 100vw" className="aspect-square w-full overflow-hidden rounded-[15px]" />
                        <h3 className="mt-[15px] text-[23px] leading-none font-semibold tracking-[-0.025em] text-[#f7f7f7] uppercase">{step.title}</h3>
                        <p className="mt-[23px] text-lg leading-[1.33] text-white">{step.text}</p>
                    </li>
                ))}
            </ol>
        </Section>
    )
}
