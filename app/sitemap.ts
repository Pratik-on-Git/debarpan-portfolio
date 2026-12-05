import type { MetadataRoute } from "next"
import { CASE_STUDY_SLUGS } from "@/lib/content/projects"
import { absoluteUrl } from "@/lib/site"
import { CASE_STUDY_PRIORITY, SITEMAP_PAGES } from "@/lib/sitemapPages"
import { WEBSITE_PROJECT } from "@/routes/WebsiteRoute"

// Public pages only. The fixed ones and their priorities live in
// lib/sitemapPages.ts, which tests/sitemap.test.ts checks against the pages
// that actually exist on disk — /works was missing from here while being live
// and linked from the header.
//
// No `lastModified`. There is no per-page modification date to report: the
// copy lives in lib/content/*.ts and changes when the client sends new copy,
// not on a schedule. Stamping every entry with the build time would claim the
// whole site changed on every deploy, which is the fastest way to teach a
// crawler to ignore the field.
export default function sitemap(): MetadataRoute.Sitemap {
    return [
        ...SITEMAP_PAGES.map((page) => ({
            url: absoluteUrl(page.path),
            changeFrequency: page.changeFrequency,
            priority: page.priority,
        })),
        ...CASE_STUDY_SLUGS.map((slug) => ({
            url: absoluteUrl(WEBSITE_PROJECT(slug)),
            changeFrequency: "monthly" as const,
            priority: CASE_STUDY_PRIORITY,
        })),
    ]
}
