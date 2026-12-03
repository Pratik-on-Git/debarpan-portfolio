import Image from "next/image"
import { ProjectButton } from "@/components/Application/Website/portfolio/Pill"
import { PAGE_FRAME } from "@/components/Application/Website/portfolio/Section"
import SpotlightGroup from "@/components/Application/Website/portfolio/SpotlightGroup"
import type { Project } from "@/lib/content/projects"
import { cn } from "@/lib/utils"
import { WEBSITE_PROJECT } from "@/routes/WebsiteRoute"

// Closing card (1180 × 440, 160px above, 120px below): "Next project", the
// project's name at 64px and its platform line, a "View case study" pill
// (dimmed "coming soon" until that study exists), and its artwork on the
// right 560px, fading in from the card colour (the fade is part of the
// image, as exported from the design).
//
// Positions are the design's, in cqw of the card (px ÷ 11.8); phones stack
// the copy above the artwork. Motion: the card lifts in and the artwork
// settles; hovering the card slowly pushes into the artwork.
export default function NextProject({ project }: { project: Project }) {
    const href = project.caseStudy ? WEBSITE_PROJECT(project.slug) : undefined

    return (
        <section id="next-project" aria-labelledby="next-project-title" className={cn(PAGE_FRAME, "pt-24 pb-20 sm:pt-32 lg:pt-40 lg:pb-[120px]")}>
            <div data-reveal="lift">
                <SpotlightGroup>
                    <article
                        data-spotlight=""
                        className="pf-smooth group @container relative flex flex-col overflow-hidden rounded-[28px] border border-pf-line bg-pf-card sm:rounded-[50px] md:block md:aspect-1180/440"
                    >
                        {project.art && (
                            <div aria-hidden className="relative order-last aspect-560/440 overflow-hidden md:absolute md:inset-y-0 md:right-0 md:aspect-auto md:w-[47.46cqw]">
                                {/* `pf-fade-left` (globals.css) masks the baked black edge on the
                                    light card; the dark export stays unchanged as the reference. */}
                                <div className="pf-settle pf-fade-left absolute inset-0">
                                    <Image
                                        src={project.art.src}
                                        alt=""
                                        fill
                                        quality={90}
                                        sizes="(min-width: 1280px) 560px, (min-width: 768px) 47vw, 100vw"
                                        className="object-cover transition-[scale] duration-[1400ms] ease-(--ease-pf) group-hover:scale-105"
                                    />
                                </div>
                                {/* Phones: fade into the copy above. (Desktop's 300px fade from the left is part of the artwork.) */}
                                <div className="absolute inset-0 bg-[linear-gradient(180deg,var(--color-pf-card)_0%,transparent_40%)] md:hidden" />
                            </div>
                        )}

                        <div className="relative z-10 flex flex-col gap-4 p-8 pb-6 sm:p-16 sm:pb-8 md:absolute md:top-[5.42cqw] md:left-[5.42cqw] md:p-0">
                            <p className="text-lg leading-[1.45] font-medium tracking-[-0.015em] text-pf-lilac sm:text-xl">Next project</p>
                            <h2 id="next-project-title" className="text-[clamp(2.5rem,5.42cqw,4rem)] leading-[1.08] font-medium tracking-[-0.03em] text-pf-ink">
                                {project.name}
                            </h2>
                            <p className="text-lg leading-[1.45] tracking-[-0.015em] text-pf-muted sm:text-xl">{project.tag}</p>
                        </div>

                        <div className="relative z-10 px-8 pb-8 sm:px-16 sm:pb-12 md:absolute md:top-[27.12cqw] md:left-[5.42cqw] md:p-0">
                            <ProjectButton href={href} label="View case study" />
                        </div>
                    </article>
                </SpotlightGroup>
            </div>
        </section>
    )
}
