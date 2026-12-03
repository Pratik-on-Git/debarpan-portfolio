import Link from "next/link"
import type { ReactNode } from "react"
import { cn } from "@/lib/utils"
import { pillClassName } from "./Pill"
import { PAGE_FRAME } from "./Section"

type Cta = { href: string; label: string }

type PageHeroProps = {
    eyebrow: string
    title: ReactNode
    lead: string
    primary?: Cta
    secondary?: Cta
    aside?: ReactNode
}

// Same-page "#section" links are plain <a>: Lenis (anchors: true) glides to
// them and the browser still updates the hash and focus. A <Link> would also
// run Next's instant hash scroll, fighting the glide.
const CtaLink = ({ cta, className }: { cta: Cta; className: string }) =>
    cta.href.startsWith("#") ? (
        <a href={cta.href} className={className}>
            {cta.label}
        </a>
    ) : (
        <Link href={cta.href} className={className}>
            {cta.label}
        </Link>
    )

// Top of the secondary portfolio pages (Rapper): one <h1>, a lead and up to
// two pill actions, in the same black card with glows as the Designer hero.
const PageHero = ({ eyebrow, title, lead, primary, secondary, aside }: PageHeroProps) => (
    <section className={cn(PAGE_FRAME, "pt-6 sm:pt-16 lg:pt-24")}>
        <div className="pf-smooth relative isolate overflow-hidden rounded-[28px] border border-pf-line bg-pf-canvas px-6 py-14 sm:rounded-[50px] sm:px-12 sm:py-20 lg:px-[100px] lg:py-28">
            <div
                aria-hidden
                className="pf-glow-page absolute inset-0 -z-10"
            />
            <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-end">
                <div>
                    <p className="mb-5 text-lg leading-[1.45] font-medium tracking-[-0.015em] text-pf-lilac sm:text-xl">{eyebrow}</p>
                    <h1 className="text-[clamp(2.75rem,6vw,4.75rem)] leading-[1.02] font-medium tracking-[-0.04em] text-balance text-pf-ink">{title}</h1>
                    <p className="mt-6 max-w-xl text-[clamp(1.125rem,1.9vw,1.5rem)] leading-[1.25] tracking-[-0.015em] text-pretty text-pf-muted">{lead}</p>
                    {(primary || secondary) && (
                        <div className="mt-10 flex flex-wrap gap-4">
                            {primary && <CtaLink cta={primary} className={pillClassName()} />}
                            {secondary && <CtaLink cta={secondary} className={pillClassName({ variant: "ghost" })} />}
                        </div>
                    )}
                </div>
                {aside && <div>{aside}</div>}
            </div>
        </div>
    </section>
)

export default PageHero
