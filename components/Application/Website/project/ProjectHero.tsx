import LiveDot from "@/components/Application/Website/portfolio/LiveDot"
import RevealLines from "@/components/Application/Website/portfolio/RevealLines"
import { PAGE_FRAME } from "@/components/Application/Website/portfolio/Section"
import type { Project } from "@/lib/content/projects"
import { revealDelay } from "@/lib/motion"
import { cn } from "@/lib/utils"

// Case study opening: the project name (72px) with its summary on the right
// (500px; a line break in the copy starts a new line), then the facts strip —
// Role · Timeline · Category · Required for · Status — between two
// hairlines, 75px below. A fact's `tone` colours its value: "live"
// (Flexworx, Tata Tiscon) is green with the breathing dot, "hold" (Urban
// Guest's "Under development") is the design's red.
//
// The design's 75px gaps are measured to cap height (leading-trim); as CSS
// padding around the 72px line box they come out at 61px / 59px.
//
// Above the fold, so it plays on first paint (CSS only): the name rises out
// of its mask, the summary fades up, both hairlines draw in from the left
// and the facts follow one after another.
export default function ProjectHero({ project }: { project: Project }) {
    const study = project.caseStudy!
    return (
        <>
            <section aria-labelledby="project-title" className={`${PAGE_FRAME} pt-12 sm:pt-14 lg:pt-[61px]`}>
                <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between md:gap-[50px]">
                    <RevealLines
                        as="h1"
                        mode="intro"
                        id="project-title"
                        lines={[project.name]}
                        style={revealDelay(100)}
                        className="text-[clamp(3rem,5.63vw,4.5rem)] leading-[1.15] font-normal tracking-[-0.03em] text-pf-strong"
                    />
                    <p data-intro="up" style={revealDelay(260)} className="max-w-[500px] text-base leading-[1.31] tracking-[-0.015em] text-pretty whitespace-pre-line text-pf-subtle">
                        {study.summary}
                    </p>
                </div>
            </section>

            <section aria-label="Project facts" className={`${PAGE_FRAME} pt-10 pb-12 sm:pt-12 sm:pb-16 lg:pt-[59px] lg:pb-[75px]`}>
                <div data-intro="draw" style={revealDelay(300)} className="h-px bg-pf-line" />
                <dl className="grid grid-cols-2 gap-x-6 gap-y-6 py-8 sm:grid-cols-3 lg:grid-cols-5 lg:gap-10">
                    {study.facts.map((fact, index) => (
                        <div key={fact.label} data-intro="up" style={revealDelay(380 + index * 70)} className="flex flex-col gap-2">
                            <dt className="text-sm leading-[1.45] text-pf-muted">{fact.label}</dt>
                            <dd
                                className={cn(
                                    "text-lg leading-[1.45] font-medium tracking-[-0.015em] sm:text-xl",
                                    fact.tone === "live" && "flex items-center gap-[0.4em] text-pf-live",
                                    fact.tone === "hold" && "text-pf-alert",
                                    !fact.tone && "text-pf-ink"
                                )}
                            >
                                {fact.value}
                                {fact.tone === "live" && <LiveDot className="size-[0.27em]" />}
                            </dd>
                        </div>
                    ))}
                </dl>
                <div data-intro="draw" style={revealDelay(420)} className="h-px bg-pf-line" />
            </section>
        </>
    )
}
