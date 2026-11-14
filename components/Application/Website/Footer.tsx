import type { ReactNode } from "react"
import { DESIGNER_CONTENT } from "@/lib/content/designer"
import { SITE } from "@/lib/site"
import { cn } from "@/lib/utils"
import { WEBSITE_DESIGNER } from "@/routes/WebsiteRoute"
import { PAGE_FRAME } from "./portfolio/Section"
import SectionLink from "./SectionLink"

const LINK = "text-[13px] leading-[1.45] text-pf-muted transition-colors hover:text-pf-ink"

// Site footer from the design: hairline · credit · Work / Studio / Connect
// columns · hairline · copyright and coordinates. Static: the year is fixed in
// lib/site.ts (a render-time clock read would block prerendering), and
// links without an href (socials, résumé not shared yet) are left out.
const Footer = () => {
    const projects = DESIGNER_CONTENT.work.projects
    const socials = SITE.socials.filter((social) => social.href)

    return (
        <footer className="bg-black">
            <div className={cn(PAGE_FRAME, "flex flex-col gap-10 pt-16 pb-12")}>
                <hr className="border-pf-line" />
                <p className="text-[13px] leading-[1.45] text-pf-subtle">{SITE.credit}</p>

                <div className="grid grid-cols-2 gap-x-10 gap-y-10 sm:flex sm:gap-[120px]">
                    <Column title="Work">
                        {projects.map((project) => (
                            <li key={project.id}>
                                <SectionLink path={WEBSITE_DESIGNER} hash="work" className={LINK}>
                                    {project.name}
                                </SectionLink>
                            </li>
                        ))}
                        <li>
                            <SectionLink path={WEBSITE_DESIGNER} hash="work" className={LINK}>
                                All projects
                            </SectionLink>
                        </li>
                    </Column>

                    <Column title="Studio">
                        <li>
                            <SectionLink path={WEBSITE_DESIGNER} hash="about" className={LINK}>
                                About
                            </SectionLink>
                        </li>
                        <li>
                            <SectionLink path={WEBSITE_DESIGNER} hash="process" className={LINK}>
                                Process
                            </SectionLink>
                        </li>
                        {SITE.resume && (
                            <li>
                                <a href={SITE.resume} target="_blank" rel="noopener noreferrer" className={LINK}>
                                    Résumé
                                </a>
                            </li>
                        )}
                    </Column>

                    <Column title="Connect">
                        <li>
                            <a href={`mailto:${SITE.email}`} className={LINK}>
                                {SITE.email}
                            </a>
                        </li>
                        {socials.map((social) => (
                            <li key={social.label}>
                                <a href={social.href} target="_blank" rel="noopener noreferrer" className={LINK}>
                                    {social.label}
                                </a>
                            </li>
                        ))}
                    </Column>
                </div>

                <hr className="border-pf-line" />
                <div className="flex flex-col gap-2 text-[13px] leading-[1.45] text-pf-subtle sm:flex-row sm:justify-between">
                    <p>
                        Copyright © {SITE.copyrightYear} {SITE.name}. All rights reserved.
                    </p>
                    <p>{SITE.location}</p>
                </div>
            </div>
        </footer>
    )
}

function Column({ title, children }: { title: string; children: ReactNode }) {
    return (
        <nav aria-label={title}>
            <h2 className="text-[13px] leading-[1.45] font-medium text-pf-ink">{title}</h2>
            <ul className="mt-3 flex flex-col gap-3 text-[13px] leading-[1.45]">{children}</ul>
        </nav>
    )
}

export default Footer
