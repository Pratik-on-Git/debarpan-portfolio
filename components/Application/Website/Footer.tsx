import type { ReactNode } from "react"
import Link from "next/link"
import { revealDelay, STAGGER_MS } from "@/lib/motion"
import { SITE } from "@/lib/site"
import { cn } from "@/lib/utils"
import { WEBSITE_CONTACT, WEBSITE_HOME, WEBSITE_RAPPER, WEBSITE_WORKS } from "@/routes/WebsiteRoute"
import { PAGE_FRAME } from "./portfolio/Section"
import FooterLights from "./FooterLights"
import SectionLink from "./SectionLink"

// On phones each link gets a 44px row to tap (the list closes up to keep the
// column about as tall); from `sm` it is the design's plain 13px line again.
const LINK = "inline-flex min-h-11 items-center text-[13px] leading-[1.45] text-pf-muted transition-colors duration-300 hover:text-pf-ink sm:min-h-0"

// Site footer from the design: a full-width hairline on top, then
// Navigation / Studio / Connect columns (120px apart), an 1180px hairline and
// the copyright line with the coordinates — 64px top, 48px bottom, 60px
// between the rows.
//
// A soft periwinkle glow spills down from above the top edge (the design's
// blurred ellipse sitting just above the footer, drawn as a gradient).
//
// Static: the year is fixed in lib/site.ts (a render-time clock read would
// block prerendering), and links without an href (socials, résumé not shared
// yet) are left out. The columns fade up one after another on scroll.
const Footer = () => {
    const socials = SITE.socials.filter((social) => social.href)

    return (
        <footer className="relative isolate overflow-hidden border-t border-pf-line bg-pf-canvas">
            <FooterLights />
            <div className={cn(PAGE_FRAME, "flex flex-col gap-10 pt-16 pb-12 sm:gap-[60px]")}>
                <div className="grid grid-cols-2 gap-x-10 gap-y-10 sm:flex sm:gap-[120px]">
                    <Column title="Navigation" index={0}>
                        <li>
                            <Link href={WEBSITE_HOME} className={LINK}>
                                Home
                            </Link>
                        </li>
                        <li>
                            <Link href={WEBSITE_WORKS} className={LINK}>
                                Works
                            </Link>
                        </li>
                        <li>
                            <Link href={WEBSITE_RAPPER} className={LINK}>
                                Rapper
                            </Link>
                        </li>
                        <li>
                            <Link href={WEBSITE_CONTACT} className={LINK}>
                                Contact
                            </Link>
                        </li>
                    </Column>

                    <Column title="Studio" index={1}>
                        <li>
                            <SectionLink path={WEBSITE_HOME} hash="overview" className={LINK}>
                                About
                            </SectionLink>
                        </li>
                        <li>
                            <SectionLink path={WEBSITE_HOME} hash="process" className={LINK}>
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

                    <Column title="Connect" index={2}>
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
                <div className="flex flex-col gap-2 pb-[env(safe-area-inset-bottom)] text-[13px] leading-[1.45] text-pf-subtle sm:flex-row sm:justify-between sm:pb-0">
                    <p>
                        Copyright © {SITE.copyrightYear} {SITE.name}. All rights reserved.
                    </p>
                    <p>{SITE.location}</p>
                </div>
            </div>
        </footer>
    )
}

function Column({ title, index, children }: { title: string; index: number; children: ReactNode }) {
    return (
        <nav aria-label={title} data-reveal="up" style={revealDelay(index * STAGGER_MS)}>
            <h2 className="text-[13px] leading-[1.45] font-medium text-pf-ink">{title}</h2>
            <ul className="mt-1 flex flex-col text-[13px] leading-[1.45] sm:mt-3 sm:gap-3">{children}</ul>
        </nav>
    )
}

export default Footer
