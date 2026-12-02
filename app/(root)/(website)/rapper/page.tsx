import type { Metadata } from "next"
import Image from "next/image"
import { ArrowUpRightIcon, PlayIcon } from "lucide-react"
import ContactCta from "@/components/Application/Website/portfolio/ContactCta"
import ContentPending from "@/components/Application/Website/portfolio/ContentPending"
import PageHero from "@/components/Application/Website/portfolio/PageHero"
import Section, { CARD } from "@/components/Application/Website/portfolio/Section"
import SectionHeader from "@/components/Application/Website/portfolio/SectionHeader"
import { RAPPER_CONTENT as content } from "@/lib/content/rapper"
import { cn } from "@/lib/utils"
import { WEBSITE_CONTACT_FOR, WEBSITE_RAPPER } from "@/routes/WebsiteRoute"

export const metadata: Metadata = {
    title: content.meta.title,
    description: content.meta.description,
    alternates: { canonical: WEBSITE_RAPPER },
    openGraph: { title: content.meta.title, description: content.meta.description, url: WEBSITE_RAPPER },
}

// "2026-11-14" → "14 Nov 2026" without touching the clock (stays prerenderable).
const formatShowDate = (date: string) => {
    const parsed = new Date(`${date}T00:00:00Z`)
    return Number.isNaN(parsed.getTime())
        ? date
        : new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(parsed)
}

const ExternalLink = ({ href, label }: { href: string; label: string }) => (
    <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex h-9 items-center gap-1 rounded-full border border-pf-line bg-pf-pill px-[18px] text-sm text-pf-soft transition-colors hover:border-pf-dim hover:text-pf-ink"
    >
        {label}
        <ArrowUpRightIcon className="size-3.5" aria-hidden />
    </a>
)

// The Rapper page in the site's dark language, until its own Figma arrives:
// hero card · music · videos · shows · about · closing CTA. Empty lists in
// lib/content/rapper.ts render a "coming soon" placeholder.
export default function RapperPage() {
    return (
        <>
            <PageHero
                eyebrow={content.hero.eyebrow}
                title={content.hero.title}
                lead={content.hero.lead}
                primary={{ href: WEBSITE_CONTACT_FOR("rapper"), label: content.cta.label }}
                secondary={{ href: "#music", label: "Listen" }}
                aside={
                    content.platforms.length ? (
                        <div className="flex flex-wrap gap-2 lg:justify-end">
                            {content.platforms.map((platform) => (
                                <ExternalLink key={platform.href} {...platform} />
                            ))}
                        </div>
                    ) : null
                }
            />

            <Section aria-labelledby="music">
                <SectionHeader eyebrow="Discography" title="Music" id="music" className="mb-10 sm:mb-16" />
                {content.releases.length ? (
                    <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
                        {content.releases.map((release) => (
                            <li key={`${release.title}-${release.year}`}>
                                <div className="pf-smooth relative aspect-square overflow-hidden rounded-[24px] border border-pf-line bg-pf-card">
                                    {release.cover && (
                                        <Image src={release.cover.src} alt={release.cover.alt} fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
                                    )}
                                </div>
                                <h3 className="mt-4 text-lg font-medium tracking-[-0.015em] text-pf-ink">{release.title}</h3>
                                <p className="text-sm text-pf-muted">
                                    {release.kind} · {release.year}
                                </p>
                                {release.links.length > 0 && (
                                    <div className="mt-3 flex flex-wrap gap-2">
                                        {release.links.map((link) => (
                                            <ExternalLink key={link.href} {...link} />
                                        ))}
                                    </div>
                                )}
                            </li>
                        ))}
                    </ul>
                ) : (
                    <ContentPending label="Releases are on their way." />
                )}
            </Section>

            <Section aria-labelledby="videos">
                <SectionHeader eyebrow="Watch" title="Videos" id="videos" className="mb-10 sm:mb-16" />
                {content.videos.length ? (
                    <ul className={cn(CARD, "divide-y divide-pf-line overflow-hidden")}>
                        {content.videos.map((video) => (
                            <li key={video.href}>
                                <a href={video.href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 p-6 transition-colors hover:bg-[var(--pf-ghost-hover)] sm:px-10">
                                    <span className="flex size-11 shrink-0 items-center justify-center rounded-full pf-button-gradient text-pf-cream">
                                        <PlayIcon className="size-4" aria-hidden />
                                    </span>
                                    <span className="flex-1 text-lg font-medium tracking-[-0.015em] text-pf-ink">{video.title}</span>
                                    {video.year && <span className="text-sm text-pf-muted">{video.year}</span>}
                                </a>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <ContentPending label="Videos are coming soon." />
                )}
            </Section>

            <Section aria-labelledby="shows">
                <SectionHeader eyebrow="Live" title="Shows" id="shows" className="mb-10 sm:mb-16" />
                {content.shows.length ? (
                    <ul className="divide-y divide-pf-line border-y border-pf-line">
                        {content.shows.map((show) => (
                            <li key={`${show.date}-${show.venue}`} className="grid gap-2 py-6 sm:grid-cols-[10rem_1fr_auto] sm:items-center">
                                <time dateTime={show.date} className="font-mono text-sm text-pf-muted">
                                    {formatShowDate(show.date)}
                                </time>
                                <span className="text-lg font-medium tracking-[-0.015em] text-pf-ink">
                                    {show.city} <span className="text-pf-muted">· {show.venue}</span>
                                </span>
                                {show.ticketUrl && <ExternalLink href={show.ticketUrl} label="Tickets" />}
                            </li>
                        ))}
                    </ul>
                ) : (
                    <ContentPending label="No shows announced yet — booking enquiries are open." />
                )}
            </Section>

            {content.about.length > 0 && (
                <Section aria-labelledby="about">
                    <SectionHeader eyebrow="About" title="The artist" id="about" className="mb-10 sm:mb-16" />
                    <div className="max-w-3xl space-y-5 text-[clamp(1.125rem,1.9vw,1.5rem)] leading-[1.35] tracking-[-0.015em] text-pretty text-pf-muted">
                        {content.about.map((paragraph) => (
                            <p key={paragraph}>{paragraph}</p>
                        ))}
                    </div>
                </Section>
            )}

            <ContactCta source="rapper" title={content.cta.title} accent={content.cta.accent} lead={content.cta.lead} label={content.cta.label} />
        </>
    )
}
