import type { Metadata } from "next"
import Image from "next/image"
import { ArrowUpRightIcon, PlayIcon } from "lucide-react"
import ContactCta from "@/components/Application/Website/portfolio/ContactCta"
import ContentPending from "@/components/Application/Website/portfolio/ContentPending"
import PageHero from "@/components/Application/Website/portfolio/PageHero"
import Section from "@/components/Application/Website/portfolio/Section"
import SectionHeader from "@/components/Application/Website/portfolio/SectionHeader"
import { RAPPER_CONTENT as content } from "@/lib/content/rapper"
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
        className="inline-flex items-center gap-1 rounded-full border border-border px-3 py-1.5 text-sm font-medium hover:bg-muted"
    >
        {label}
        <ArrowUpRightIcon className="size-3.5" aria-hidden />
    </a>
)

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
                <SectionHeader eyebrow="Discography" title="Music" id="music" />
                {content.releases.length ? (
                    <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
                        {content.releases.map((release) => (
                            <li key={`${release.title}-${release.year}`}>
                                <div className="relative aspect-square overflow-hidden rounded-xl bg-muted">
                                    {release.cover && (
                                        <Image src={release.cover.src} alt={release.cover.alt} fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
                                    )}
                                </div>
                                <h3 className="mt-3 font-semibold">{release.title}</h3>
                                <p className="text-sm text-muted-foreground">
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

            <Section tone="muted" aria-labelledby="videos">
                <SectionHeader eyebrow="Watch" title="Videos" id="videos" />
                {content.videos.length ? (
                    <ul className="divide-y divide-border rounded-2xl border border-border bg-background">
                        {content.videos.map((video) => (
                            <li key={video.href}>
                                <a href={video.href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 p-5 hover:bg-muted/50">
                                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-foreground text-background">
                                        <PlayIcon className="size-4" aria-hidden />
                                    </span>
                                    <span className="flex-1 font-medium">{video.title}</span>
                                    {video.year && <span className="text-sm text-muted-foreground">{video.year}</span>}
                                </a>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <ContentPending label="Videos are coming soon." />
                )}
            </Section>

            <Section aria-labelledby="shows">
                <SectionHeader eyebrow="Live" title="Shows" id="shows" />
                {content.shows.length ? (
                    <ul className="divide-y divide-border border-y border-border">
                        {content.shows.map((show) => (
                            <li key={`${show.date}-${show.venue}`} className="grid gap-2 py-5 sm:grid-cols-[10rem_1fr_auto] sm:items-center">
                                <time dateTime={show.date} className="font-mono text-sm text-muted-foreground">
                                    {formatShowDate(show.date)}
                                </time>
                                <span className="font-medium">
                                    {show.city} <span className="text-muted-foreground">· {show.venue}</span>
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
                <Section tone="muted" aria-labelledby="about">
                    <SectionHeader eyebrow="About" title="The artist" id="about" />
                    <div className="max-w-3xl space-y-5 text-lg text-pretty text-muted-foreground">
                        {content.about.map((paragraph) => (
                            <p key={paragraph}>{paragraph}</p>
                        ))}
                    </div>
                </Section>
            )}

            <ContactCta source="rapper" title={content.cta.title} lead={content.cta.lead} label={content.cta.label} />
        </>
    )
}
