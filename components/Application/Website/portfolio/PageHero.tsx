import Link from "next/link"
import type { ReactNode } from "react"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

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

// Top of each portfolio page: one <h1>, a lead, up to two actions.
const PageHero = ({ eyebrow, title, lead, primary, secondary, aside }: PageHeroProps) => (
    <section>
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 pb-16 pt-14 sm:px-8 sm:pb-24 sm:pt-20 lg:grid-cols-[1.3fr_1fr] lg:items-end">
            <div>
                <p className="mb-5 font-mono text-xs uppercase tracking-[0.25em] text-muted-foreground">{eyebrow}</p>
                <h1 className="text-5xl font-semibold leading-[1.02] tracking-tight text-balance sm:text-7xl">{title}</h1>
                <p className="mt-6 max-w-xl text-lg text-pretty text-muted-foreground sm:text-xl">{lead}</p>
                {(primary || secondary) && (
                    <div className="mt-9 flex flex-wrap gap-3">
                        {primary && (
                            <CtaLink cta={primary} className={cn(buttonVariants({ size: "lg" }), "h-11 rounded-full px-6")} />
                        )}
                        {secondary && (
                            <CtaLink cta={secondary} className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11 rounded-full px-6")} />
                        )}
                    </div>
                )}
            </div>
            {aside && <div>{aside}</div>}
        </div>
    </section>
)

export default PageHero
