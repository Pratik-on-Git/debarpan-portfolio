import { ChevronLink, ProjectButton } from "@/components/Application/Website/portfolio/Pill"
import Section, { CARD } from "@/components/Application/Website/portfolio/Section"
import { DESIGNER_CONTENT, type WorkProject } from "@/lib/content/designer"
import { cn } from "@/lib/utils"
import Artwork from "./Artwork"
import PhoneMockup from "./PhoneMockup"

const { work } = DESIGNER_CONTENT

// Section 6 ("Work"): a 1180 × 640 featured card (copy left, two phones on a
// cobalt glow right), then the rest in pairs of 580 × 600 cards with their
// artwork fading up from the bottom.
export default function SelectedWork() {
    const [featured, ...rest] = work.projects
    if (!featured) return null

    return (
        <Section id="work" aria-labelledby="work-title">
            <div className="pb-6 sm:pb-11">
                <h2 id="work-title" className="text-[clamp(2.375rem,5vw,4rem)] leading-[1.08] font-medium tracking-[-0.03em] text-pf-ink">
                    {work.title}
                </h2>
                <p className="mt-3 text-[clamp(1.125rem,1.9vw,1.5rem)] leading-[1.25] tracking-[-0.015em] text-pf-muted">{work.subtitle}</p>
            </div>

            <div className="flex flex-col gap-5">
                <FeaturedCard project={featured} />
                {rest.length > 0 && (
                    <ul className="grid gap-5 md:grid-cols-2">
                        {rest.map((project) => (
                            <li key={project.id}>
                                <ProjectCard project={project} />
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </Section>
    )
}

// Positions in cqw of the card (design px ÷ 11.8).
function FeaturedCard({ project }: { project: WorkProject }) {
    return (
        <article aria-labelledby={`work-${project.id}`} className="@container">
            <div className={cn(CARD, "relative isolate flex flex-col overflow-hidden md:block md:aspect-1180/640")}>
                <div
                    aria-hidden
                    className="absolute inset-0 -z-10 bg-[radial-gradient(55%_95%_at_88%_40%,rgba(80,110,240,0.55)_0%,rgba(30,60,200,0.3)_45%,transparent_80%)]"
                />

                <div className="relative z-10 px-6 pt-10 md:absolute md:top-[5.42cqw] md:left-[5.42cqw] md:w-[37.3cqw] md:p-0">
                    <p className="text-base leading-[1.45] font-medium text-pf-lilac">{project.tag}</p>
                    <h3 id={`work-${project.id}`} className="mt-4 text-[clamp(2.25rem,4.4cqw,3.25rem)] leading-[1.08] font-normal tracking-[-0.03em] text-pf-ink md:mt-[1.7cqw]">
                        {project.name}
                    </h3>
                    <p className="mt-4 text-lg leading-[1.45] tracking-[-0.015em] text-pf-muted md:mt-[1.7cqw] md:text-[clamp(1rem,1.7cqw,1.25rem)]">{project.summary}</p>
                </div>

                <ProjectButton href={project.href} label={work.featuredCta} className="relative z-10 mx-6 mt-8 self-start md:absolute md:top-[44.07cqw] md:left-[5.42cqw] md:m-0" />

                {project.visual.kind === "phones" ? (
                    <div aria-hidden className="relative mt-8 h-[110cqw] overflow-hidden md:absolute md:inset-0 md:mt-0 md:h-auto">
                        <PhoneMockup
                            screen={project.visual.back}
                            label={project.name}
                            variant="back"
                            sizes="(min-width: 768px) 26vw, 60vw"
                            className="absolute top-[-58cqw] left-[6cqw] w-[56cqw] md:top-[-13.56cqw] md:left-[58.47cqw] md:w-[25.42cqw]"
                        />
                        <PhoneMockup
                            screen={project.visual.front}
                            label={project.name}
                            sizes="(min-width: 768px) 25vw, 56vw"
                            className="absolute top-[14cqw] left-[38cqw] w-[56cqw] md:top-[12.71cqw] md:left-[72.03cqw] md:w-[24.58cqw]"
                        />
                    </div>
                ) : (
                    <div aria-hidden className="relative mt-8 aspect-square md:absolute md:inset-y-0 md:right-0 md:mt-0 md:aspect-auto md:w-1/2">
                        <Artwork art={project.visual.art} id={`work-${project.id}`} sizes="(min-width: 768px) 50vw, 100vw" className="absolute inset-0 h-full w-full" />
                        <div className="absolute inset-0 bg-[linear-gradient(90deg,var(--color-pf-card)_0%,transparent_55%)]" />
                    </div>
                )}
            </div>
        </article>
    )
}

function ProjectCard({ project }: { project: WorkProject }) {
    return (
        <article aria-labelledby={`work-${project.id}`} className={cn(CARD, "relative isolate flex h-full min-h-[520px] flex-col overflow-hidden sm:aspect-580/600 sm:min-h-0")}>
            <div className="relative z-10 flex flex-col gap-3 p-8 sm:p-12">
                <p className="text-base leading-[1.45] font-medium text-pf-lilac">{project.tag}</p>
                <h3 id={`work-${project.id}`} className="text-[clamp(1.875rem,3vw,2.25rem)] leading-[1.25] font-medium tracking-[-0.025em] text-pf-ink">
                    {project.name}
                </h3>
                <p className="max-w-[440px] text-base leading-[1.45] tracking-[-0.015em] text-pf-muted sm:text-lg">{project.summary}</p>
                <ChevronLink href={project.href} className="self-start">
                    {work.cardCta}
                </ChevronLink>
            </div>

            {/* Artwork: the bottom 360px of the card, faded in from #121212 */}
            <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-[60%]">
                {project.visual.kind === "art" ? (
                    <Artwork art={project.visual.art} id={`work-${project.id}`} sizes="(min-width: 768px) 45vw, 100vw" className="h-full w-full" />
                ) : (
                    <div className="h-full w-full bg-[radial-gradient(70%_80%_at_50%_100%,rgba(80,110,240,0.5),transparent_75%)]" />
                )}
                <div className="absolute inset-x-0 top-0 h-[56%] bg-[linear-gradient(180deg,var(--color-pf-card)_0%,rgba(18,18,18,0)_100%)]" />
            </div>
        </article>
    )
}
