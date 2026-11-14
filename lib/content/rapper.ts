// Rapper page content. TODO(content): replace with the client's material.
// Empty lists render a "coming soon" placeholder instead of an empty section.
//
// Embeds (YouTube, Spotify…) need their hosts added to the CSP frame-src in
// next.config.ts before they will load.

export type ExternalLink = { label: string; href: string }

export type Release = {
    title: string
    kind: "Single" | "EP" | "Album" | "Feature" | "Mixtape"
    year: string
    cover?: { src: string; alt: string; width: number; height: number }
    links: ExternalLink[] // Spotify, Apple Music, YouTube…
}

export type Video = { title: string; href: string; year?: string }

// `date` as YYYY-MM-DD. Shows are listed in the order given here.
export type Show = { date: string; city: string; venue: string; ticketUrl?: string }

export const RAPPER_CONTENT = {
    meta: {
        title: "Rapper",
        description: "Music, videos and live shows — plus how to book a show or request a feature.",
    },
    hero: {
        eyebrow: "Rapper",
        title: "Words first. Then the beat.",
        lead: "Releases, videos and live shows. For features, bookings and collaborations, get in touch.",
    },
    platforms: [] as ExternalLink[], // "Listen on" row
    releases: [] as Release[],
    videos: [] as Video[],
    shows: [] as Show[],
    about: [] as string[],
    cta: {
        title: "Features, shows",
        // Second line, in the gradient.
        accent: "& collaborations.",
        lead: "Share the project, the date and the city — I'll take it from there.",
        label: "Get in touch",
    },
}
