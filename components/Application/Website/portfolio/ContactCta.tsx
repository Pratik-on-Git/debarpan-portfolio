import Link from "next/link"
import { SITE } from "@/lib/site"
import type { LeadSource } from "@/lib/leadConfig"
import { revealDelay } from "@/lib/motion"
import { WEBSITE_CONTACT_FOR } from "@/routes/WebsiteRoute"
import { PillLabel, pillClassName } from "./Pill"
import RevealLines from "./RevealLines"
import { PAGE_FRAME } from "./Section"

type ContactCtaProps = {
    source: LeadSource
    title: string
    // Second line, in the blue → violet → orange gradient.
    accent: string
    // Optional: the Works design closes on the headline and buttons alone.
    lead?: string
    label: string
    // "tight" = the Works design's 150px band instead of 200px.
    band?: "default" | "tight"
}

// Closing band on each portfolio page ("Let’s make it / feel effortless."),
// 200px above and below on desktop: a 96px headline whose second line runs
// blue → violet → orange, a 24px lead, then a solid #1D1AEB pill and a ghost
// pill with the email address.
//
// The primary button opens the contact form with the page as source, so the
// right inquiry type is pre-selected.
//
// Motion: both headline lines rise out of their masks, then the lead and the
// buttons fade up; button labels roll on hover.
const ContactCta = ({ source, title, accent, lead, label, band = "default" }: ContactCtaProps) => (
    <section aria-labelledby={`cta-${source}`} className={band === "tight" ? "py-16 sm:py-32 lg:py-[150px]" : "py-20 sm:py-40 lg:py-[200px]"}>
        <div className={`${PAGE_FRAME} flex flex-col items-center gap-7 text-center sm:gap-9`}>
            <RevealLines
                id={`cta-${source}`}
                lines={[title, <span key="accent" className="pf-text-gradient-warm pb-[0.08em]">{accent}</span>]}
                lineClassName="w-fit mx-auto"
                // 2.75rem, not 3: "feel effortless." needs ~6.2× the font size in
                // width, which at 48px is wider than a 320px screen's content box.
                className="text-[clamp(2.75rem,7.5vw,6rem)] leading-none font-medium tracking-[-0.04em] text-balance text-pf-ink"
            />
            {lead && (
                <p data-reveal="up" style={revealDelay(220)} className="max-w-[620px] text-[clamp(1.125rem,1.9vw,1.5rem)] leading-[1.25] tracking-[-0.015em] text-pretty text-pf-muted">
                    {lead}
                </p>
            )}
            <div data-reveal="up" style={revealDelay(320)} className="flex w-full flex-col items-center gap-4 sm:w-auto sm:flex-row">
                <Link href={WEBSITE_CONTACT_FOR(source)} className={pillClassName({ variant: "solid", className: "w-full sm:w-auto" })}>
                    <PillLabel>{label}</PillLabel>
                </Link>
                <a href={`mailto:${SITE.email}`} className={pillClassName({ variant: "ghost", className: "w-full sm:w-auto sm:px-10" })}>
                    <PillLabel>{SITE.email}</PillLabel>
                </a>
            </div>
        </div>
    </section>
)

export default ContactCta
