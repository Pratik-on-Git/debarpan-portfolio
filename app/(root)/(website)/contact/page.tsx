import type { Metadata } from "next"
import { Suspense, type ReactNode } from "react"
import ContactForm from "@/components/Application/Website/contact/ContactForm"
import CopyEmailButton from "@/components/Application/Website/contact/CopyEmailButton"
import TopicLink from "@/components/Application/Website/contact/TopicLink"
import LocalNav from "@/components/Application/Website/portfolio/LocalNav"
import { PillLabel, pillClassName } from "@/components/Application/Website/portfolio/Pill"
import RevealLines from "@/components/Application/Website/portfolio/RevealLines"
import { PAGE_FRAME } from "@/components/Application/Website/portfolio/Section"
import { DISPLAY_TITLE, EYEBROW } from "@/components/Application/Website/portfolio/SectionHeader"
import SpotlightGroup from "@/components/Application/Website/portfolio/SpotlightGroup"
import { Skeleton } from "@/components/ui/skeleton"
import { CONTACT_CONTENT as content, type WorkingOption } from "@/lib/content/contact"
import { revealDelay, STAGGER_MS } from "@/lib/motion"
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
//   local nav · "hello." (50px above, 75px below) · "Get in touch": details
//   (email, location, elsewhere; 480px) 8px beside the enquiry form (592px),
//   1080px wide with 75px above and below · "Pick what fits." (75px above,
//   120px below) · footer
// The shell is static; the form reads ?for= on the client, so it sits behind
// Suspense (required for useSearchParams under Cache Components).
//
// Motion, in the site's vocabulary: "hello." rises out of its mask on first
// paint and the lead follows; the cards fade up one after another; the
// detail and option cards carry the cursor glow; "Enquire" glides to the
// form with the matching topic already selected.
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

            <section aria-labelledby="contact-title" className={cn(PAGE_FRAME, "flex flex-col items-center gap-5 pt-10 pb-10 text-center sm:gap-6 sm:pt-[50px] sm:pb-[75px]")}>
                <RevealLines
                    as="h1"
                    mode="intro"
                    id="contact-title"
                    lines={[content.hero.title]}
                    style={revealDelay(100)}
                    lineClassName="mx-auto w-fit bg-[linear-gradient(97.65deg,#667cff_1.79%,#b5bffc_64.46%)] bg-clip-text text-transparent"
                    className="text-[clamp(5rem,10.6vw,8.5rem)] leading-none font-medium tracking-[-0.045em]"
                />
                <p data-intro="up" style={revealDelay(300)} className="max-w-[720px] text-[clamp(1.125rem,1.9vw,1.5rem)] leading-[1.25] tracking-[-0.015em] text-balance text-pf-muted">
                    {content.hero.lead}
                </p>
            </section>

            {/* Get in touch: 1080px wide (100px side padding in the 1280 frame).
                minmax(0, …) tracks: the scrolling tag row inside the form must
                not widen its column to its own full length. */}
            <section aria-label="Get in touch" className={cn(PAGE_FRAME, "pt-6 pb-16 sm:pt-[75px] sm:pb-[75px]")}>
                <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,480fr)_minmax(0,592fr)] lg:gap-2 lg:px-[50px]">
                    <SpotlightGroup className="flex flex-col gap-5">
                        <Panel id="email" label={content.email.label} delay={0}>
                            <a href={`mailto:${SITE.email}`} className={cn(PANEL_VALUE, "break-all transition-colors duration-300 hover:text-pf-lilac")}>
                                {SITE.email}
                            </a>
                            <p className={PANEL_TEXT}>{content.email.text}</p>
                            <div className="flex flex-wrap gap-3">
                                <a href={`mailto:${SITE.email}`} className={pillClassName({ className: "flex-1 px-6 sm:px-[50px]" })}>
                                    <PillLabel>{content.email.write}</PillLabel>
                                </a>
                                <CopyEmailButton email={SITE.email} label={content.email.copy} className="flex-1" />
                            </div>
                        </Panel>

                        <Panel label={content.location.label} delay={STAGGER_MS}>
                            <p className={PANEL_VALUE}>{content.location.coordinates}</p>
                            <p className={PANEL_TEXT}>
                                {content.location.text.map((line) => (
                                    <span key={line} className="block">
                                        {line}
                                    </span>
                                ))}
                            </p>
                        </Panel>

                        <Panel id="elsewhere" label={content.elsewhere.label} gap="gap-0" delay={STAGGER_MS * 2}>
                            <ul className="divide-y divide-pf-line">
                                {networks.map((network) => (
                                    <li key={network.label}>
                                        <NetworkRow label={network.label} href={network.href} />
                                    </li>
                                ))}
                            </ul>
                        </Panel>
                    </SpotlightGroup>

                    <div data-reveal="up" style={revealDelay(STAGGER_MS)}>
                        <div id="enquiry" className={PANEL}>
                            <Suspense fallback={<Skeleton className="h-[45rem] w-full rounded-2xl bg-pf-panel" />}>
                                <ContactForm />
                            </Suspense>
                        </div>
                    </div>
                </div>
            </section>

            {/* Ways to work together: 75px above, 120px below, 64px gap */}
            <section aria-labelledby="working-together" className={cn(PAGE_FRAME, "pt-12 pb-20 sm:pt-[75px] sm:pb-[120px]")}>
                <div className="flex flex-col gap-4 sm:gap-6">
                    <p data-reveal="up" className={EYEBROW}>
                        {content.workingTogether.eyebrow}
                    </p>
                    <RevealLines id="working-together" lines={[content.workingTogether.title]} style={revealDelay(80)} className={DISPLAY_TITLE} />
                </div>
                <SpotlightGroup as="ul" className="mt-10 grid gap-5 sm:mt-16 md:grid-cols-3">
                    {content.workingTogether.options.map((option, index) => (
                        <li key={option.id} data-reveal="up" style={revealDelay(index * STAGGER_MS)} className="flex">
                            <OptionCard option={option} />
                        </li>
                    ))}
                </SpotlightGroup>
            </section>
        </>
    )
}

// The reveal sits on a wrapper: it and the spotlight both own `transition`.
function Panel({ id, label, gap = "gap-4", delay, children }: { id?: string; label: string; gap?: string; delay: number; children: ReactNode }) {
    return (
        <div data-reveal="up" style={revealDelay(delay)}>
            <div id={id} data-spotlight="" className={cn(PANEL, "flex flex-col", gap)}>
                <h2 className={PANEL_LABEL}>{label}</h2>
                {children}
            </div>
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
            <span className="text-base text-pf-muted transition-colors duration-300 group-hover:text-pf-lilac">
                Open{" "}
                <span aria-hidden className="inline-block transition-transform duration-300 ease-(--ease-pf) group-hover:translate-x-0.5">
                    ›
                </span>
            </span>
        </a>
    )
}

// One "Pick what fits." card (380 wide, 40/40/48 padding, radius 24). The
// featured one is solid #1D1AEB with cream copy, as designed; its link opens
// an email instead of the form. That blue is a brand colour, not a theme
// one, so everything on it keeps the on-accent cream in light mode too.
function OptionCard({ option }: { option: WorkingOption }) {
    return (
        <div
            data-spotlight=""
            className={cn(
                "flex w-full flex-col gap-4 rounded-3xl border px-8 pt-8 pb-10 sm:px-10 sm:pt-10 sm:pb-12",
                option.featured ? "border-pf-line bg-pf-blue" : "border-pf-line bg-pf-card"
            )}
        >
            <h3 className={cn("text-[clamp(1.5rem,2.2vw,1.75rem)] leading-[1.25] font-medium tracking-[-0.02em]", option.featured ? "text-pf-accent-ink" : "text-pf-ink")}>
                {option.title}
            </h3>
            <p className={cn("max-w-[300px] text-lg leading-[1.45] tracking-[-0.015em]", option.featured ? "text-pf-accent-ink/85" : "text-pf-muted")}>{option.text}</p>
            {option.email ? (
                <a
                    href={`mailto:${SITE.email}?subject=${encodeURIComponent(option.email.subject)}`}
                    className={cn(
                        "group/chev inline-flex items-center gap-1 self-start text-lg tracking-[-0.015em] hover:underline hover:underline-offset-4",
                        option.featured ? "text-pf-accent-ink" : "text-pf-lilac"
                    )}
                >
                    {option.cta}
                    <span aria-hidden className="transition-transform duration-300 ease-(--ease-pf) group-hover/chev:translate-x-0.5">
                        ›
                    </span>
                </a>
            ) : (
                <TopicLink topic={option.topic} className="self-start">
                    {option.cta}
                    <span className="sr-only">: {option.title}</span>
                </TopicLink>
            )}
        </div>
    )
}
