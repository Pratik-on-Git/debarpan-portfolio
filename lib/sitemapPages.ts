// The site's fixed public pages and how they rank against each other, as the
// sitemap reports them. Case studies are not here: they come from
// CASE_STUDY_SLUGS, which is generated from the project content.
//
// This list is separate from app/sitemap.ts for one reason:
// tests/sitemap.test.ts walks the app directory and fails if a public page
// exists without an entry here. /works was live, prerendered and linked from
// the header for some time while being absent from the sitemap, and nothing
// could have noticed.
//
// Relative imports only, so Node's type stripping can load it in a test (same
// reason as leadConfig and leadIndexes — see the Conventions section of
// CLAUDE.md).

import { WEBSITE_CONTACT, WEBSITE_HOME, WEBSITE_RAPPER, WEBSITE_WORKS } from "../routes/WebsiteRoute.ts"

export type SitemapPage = {
    path: string
    priority: number
    changeFrequency: "yearly" | "monthly" | "weekly"
}

// Priorities are relative within one site and nothing more, so the only thing
// worth getting right is the order. The home page is the designer portfolio
// itself; /works is its index and the main way into the case studies; /rapper
// is still the shared placeholder waiting on its own design, and had been
// claiming the same priority as the home page.
export const SITEMAP_PAGES: readonly SitemapPage[] = [
    { path: WEBSITE_HOME, priority: 1, changeFrequency: "monthly" },
    { path: WEBSITE_WORKS, priority: 0.9, changeFrequency: "monthly" },
    { path: WEBSITE_CONTACT, priority: 0.6, changeFrequency: "yearly" },
    { path: WEBSITE_RAPPER, priority: 0.3, changeFrequency: "yearly" },
]

// Case studies sit between /works and /contact: each is real content a search
// result should be able to land on directly.
export const CASE_STUDY_PRIORITY = 0.8
