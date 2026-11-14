// Site identity — the single place to change the name, tagline and links.
// TODO(content): fill in the social / résumé links when the client shares
// them. Entries with an empty href are not rendered.

const rawUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"

export const SITE = {
    name: "Debarpan Dey",
    title: "Debarpan Dey — Designer & Rapper",
    // Public contact address shown in the header and footer (from the design).
    email: "desgn.dd@gmail.com",
    description: "Designer and rapper. Selected design work, music, and how to get in touch for projects, features and bookings.",
    url: rawUrl.replace(/\/+$/, ""),
    locale: "en_IN",
    // Footer legal line. A fixed year, not `new Date()`: a render-time clock
    // read would block prerendering under Cache Components.
    copyrightYear: 2026,
    location: "22° N & 88° E · India",
    // Footer credit line (the design's note, minus its "placeholders" remark).
    credit: "Designed by Debarpan Dey. Set in Geist.",
    resume: "",
    socials: [
        { label: "LinkedIn", href: "" },
        { label: "Behance", href: "" },
        { label: "Instagram", href: "" },
    ] as { label: string; href: string }[],
} as const

export const absoluteUrl = (path = "/") => `${SITE.url}${path.startsWith("/") ? path : `/${path}`}`
