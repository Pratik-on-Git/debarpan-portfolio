// Site identity — the single place to change the name, tagline and links.
// TODO(content): add social links when the client shares them.

const rawUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"

export const SITE = {
    name: "Debarpan Dey",
    title: "Debarpan Dey — Designer & Rapper",
    // Public contact address shown in the header (from the design).
    email: "desgn.dd@gmail.com",
    description: "Designer and rapper. Selected design work, music, and how to get in touch for projects, features and bookings.",
    url: rawUrl.replace(/\/+$/, ""),
    locale: "en_IN",
    socials: [] as { label: string; href: string }[],
} as const

export const absoluteUrl = (path = "/") => `${SITE.url}${path.startsWith("/") ? path : `/${path}`}`
