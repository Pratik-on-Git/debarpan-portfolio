import Link from "next/link"
import { SITE } from "@/lib/site"
import type { LeadSource } from "@/lib/leadConfig"
import { WEBSITE_CONTACT_FOR } from "@/routes/WebsiteRoute"
import { pillClassName } from "./Pill"
import { PAGE_FRAME } from "./Section"

type ContactCtaProps = {
    source: LeadSource
    title: string
    // Second line, in the blue → violet gradient.
    accent: string
    lead: string
    label: string
}

// Closing band on each portfolio page ("Let’s make it / feel effortless.").
// The primary button opens the contact form with the page as source, so the
// right inquiry type is pre-selected; the ghost button is the email address.
const ContactCta = ({ source, title, accent, lead, label }: ContactCtaProps) => (
    <section aria-labelledby={`cta-${source}`} className="pt-32 pb-24 sm:pt-40 lg:pt-[200px] lg:pb-40">
        <div className={`${PAGE_FRAME} flex flex-col items-center gap-7 text-center sm:gap-9`}>
            <h2 id={`cta-${source}`} className="text-[clamp(3rem,7.5vw,6rem)] leading-none font-medium tracking-[-0.04em] text-balance text-pf-ink">
                <span className="block">{title}</span>
                <span className="block pf-text-gradient pb-[0.08em]">{accent}</span>
            </h2>
            <p className="max-w-[620px] text-[clamp(1.125rem,1.9vw,1.5rem)] leading-[1.25] tracking-[-0.015em] text-pretty text-pf-muted">{lead}</p>
            <div className="flex w-full flex-col items-center gap-4 sm:w-auto sm:flex-row">
                <Link href={WEBSITE_CONTACT_FOR(source)} className={pillClassName({ className: "w-full sm:w-auto" })}>
                    {label}
                </Link>
                <a href={`mailto:${SITE.email}`} className={pillClassName({ variant: "ghost", className: "w-full sm:w-auto" })}>
                    {SITE.email}
                </a>
            </div>
        </div>
    </section>
)

export default ContactCta
