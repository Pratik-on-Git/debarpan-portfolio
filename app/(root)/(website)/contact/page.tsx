import type { Metadata } from "next"
import { Suspense, type ReactNode } from "react"
import ContactForm from "@/components/Application/Website/contact/ContactForm"
import CopyEmailButton from "@/components/Application/Website/contact/CopyEmailButton"
import LocalNav from "@/components/Application/Website/portfolio/LocalNav"
import { ChevronLink, pillClassName } from "@/components/Application/Website/portfolio/Pill"
import Section, { PAGE_FRAME } from "@/components/Application/Website/portfolio/Section"
import SectionHeader from "@/components/Application/Website/portfolio/SectionHeader"
import { Skeleton } from "@/components/ui/skeleton"
import { CONTACT_CONTENT as content } from "@/lib/content/contact"
import { SITE } from "@/lib/site"
import { cn } from "@/lib/utils"
import { WEBSITE_CONTACT } from "@/routes/WebsiteRoute"

export const metadata: Metadata = {
    title: content.meta.title,
    description: content.meta.description,
    alternates: { canonical: WEBSITE_CONTACT },
    openGraph: { title: content.meta.title, description: content.meta.description, url: WEBSITE_CONTACT },
}

// Detail and form cards: #121212, hairline, radius 24.
const PANEL = "rounded-3xl border border-pf-line bg-pf-card p-6"
const PANEL_LABEL = "text-base leading-[1.45] font-medium text-pf-lilac"
const PANEL_VALUE = "text-[clamp(1.625rem,2.5vw,2rem)] leading-[1.25] font-medium tracking-[-0.02em] text-pf-ink"
const PANEL_TEXT = "text-lg leading-[1.45] tracking-[-0.015em] text-pf-muted"

// Built from the Figma "CONTACT" frame, top to bottom:
//   local nav · "hello." · details (email, location, elsewhere) beside the
//   project enquiry form · "Pick what fits." · footer
// The shell is static; the form reads ?for= on the client, so it sits behind
// Suspense (required for useSearchParams under Cache Components).
export default function ContactPage() {
    const networks = content.elsewhere.networks.map((label) => SITE.socials.find((social) => social.label === label) ?? { label, href: "" })

    return (
        <>
            <LocalNav
                label="Contact sections"
                title={content.localNav.title}
                items={content.localNav.items}
                cta={{ label: content.localNav.cta, href: `mailto:${SITE.email}` }}
            />

            {/* Hero: 50px above, 75px below, 24px gap */}
            <section aria-labelledby="contact-title" className={cn(PAGE_FRAME, "flex flex-col items-center gap-5 pt-10 pb-10 text-center sm:gap-6 sm:pt-[50px] sm:pb-[75px]")}>
                <h1
                    id="contact-title"
                    className="bg-[linear-gradient(97.65deg,#667cff_1.79%,#b5bffc_64.46%)] bg-clip-text pb-[0.06em] text-[clamp(5rem,10.6vw,8.5rem)] leading-none font-medium tracking-[-0.045em] text-transparent"
                >
                    {content.hero.title}
                </h1>
                <p className="max-w-[720px] text-[clamp(1.125rem,1.9vw,1.5rem)] leading-[1.25] tracking-[-0.015em] text-balance text-pf-muted">{content.hero.lead}</p>
            </section>

            {/* Get in touch: 1080px wide (100px side padding in the 1280 frame) */}
            <section aria-label="Get in touch" className={cn(PAGE_FRAME, "pt-6 sm:pt-[75px]")}>
                <div className="grid items-start gap-5 lg:grid-cols-[480fr_580fr] lg:px-[50px]">
                    <div className="flex flex-col gap-5">
                        <Panel id="email" label={content.email.label}>
                            <a href={`mailto:${SITE.email}`} className={cn(PANEL_VALUE, "break-all transition-colors hover:text-pf-lilac")}>
                                {SITE.email}
                            </a>
                            <p className={PANEL_TEXT}>{content.email.text}</p>
                            <div className="flex flex-wrap gap-3">
                                <a href={`mailto:${SITE.email}`} className={pillClassName({ className: "flex-1 px-6 sm:px-[50px]" })}>
                                    {content.email.write}
                                </a>
                                <CopyEmailButton email={SITE.email} label={content.email.copy} className="flex-1" />
                            </div>
                        </Panel>

                        <Panel label={content.location.label}>
                            <p className={PANEL_VALUE}>{content.location.coordinates}</p>
                            <p className={cn(PANEL_TEXT, "max-w-[380px]")}>{content.location.text}</p>
                        </Panel>

                        <Panel id="elsewhere" label={content.elsewhere.label} gap="gap-0">
                            <ul className="divide-y divide-pf-line">
                                {networks.map((network) => (
                                    <li key={network.label}>
                                        <NetworkRow label={network.label} href={network.href} />
                                    </li>
                                ))}
                            </ul>
                        </Panel>
                    </div>

                    <div id="enquiry" className={cn(PANEL, "sm:p-6")}>
                        <Suspense fallback={<Skeleton className="h-[48rem] w-full rounded-2xl bg-pf-panel" />}>
                            <ContactForm />
                        </Suspense>
                    </div>
                </div>
            </section>

            {/* Ways to work together: 75px above, 120px below, 64px gap */}
            <Section aria-labelledby="working-together" className="pt-24 pb-20 sm:pt-[75px] sm:pb-[120px] lg:pt-[75px]">
                <SectionHeader id="working-together" eyebrow={content.workingTogether.eyebrow} title={content.workingTogether.title} />
                <ul className="mt-10 grid gap-5 sm:mt-16 md:grid-cols-3">
                    {content.workingTogether.options.map((option) => (
                        <li key={option.id} className="flex flex-col gap-4 rounded-[36px] border border-pf-line bg-pf-card px-8 pt-8 pb-10 sm:px-10 sm:pt-10 sm:pb-12">
                            <h3 className="text-[28px] leading-[1.25] font-medium tracking-[-0.02em] text-pf-ink">{option.title}</h3>
                            <p className="max-w-[300px] text-lg leading-[1.45] tracking-[-0.015em] text-pf-muted">{option.text}</p>
                            <ChevronLink href="#enquiry" className="self-start">
                                {content.workingTogether.cta}
                                <span className="sr-only">: {option.title}</span>
                            </ChevronLink>
                        </li>
                    ))}
                </ul>
            </Section>
        </>
    )
}

function Panel({ id, label, gap = "gap-4", children }: { id?: string; label: string; gap?: string; children: ReactNode }) {
    return (
        <div id={id} className={cn(PANEL, "flex flex-col", gap)}>
            <h2 className={PANEL_LABEL}>{label}</h2>
            {children}
        </div>
    )
}

// "LinkedIn ……… Open ›" row; without an href yet it reads "Soon" (no link).
function NetworkRow({ label, href }: { label: string; href: string }) {
    const name = <span className="text-[22px] leading-[1.45] font-medium tracking-[-0.02em] text-pf-ink">{label}</span>
    if (!href) {
        return (
            <div className="flex items-center justify-between py-[22px]">
                {name}
                <span className="text-base text-pf-subtle">Soon</span>
            </div>
        )
    }
    return (
        <a href={href} target="_blank" rel="noopener noreferrer" className="group flex items-center justify-between py-[22px]">
            {name}
            <span className="text-base text-pf-muted transition-colors group-hover:text-pf-lilac">
                Open <span aria-hidden>›</span>
            </span>
        </a>
    )
}
