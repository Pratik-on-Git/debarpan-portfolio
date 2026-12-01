import type { MetadataRoute } from "next"
import { CASE_STUDY_SLUGS } from "@/lib/content/projects"
import { absoluteUrl } from "@/lib/site"
import { WEBSITE_CONTACT, WEBSITE_HOME, WEBSITE_PROJECT, WEBSITE_RAPPER } from "@/routes/WebsiteRoute"

// Public pages only.
export default function sitemap(): MetadataRoute.Sitemap {
    return [
        { url: absoluteUrl(WEBSITE_HOME), changeFrequency: "monthly", priority: 1 },
        { url: absoluteUrl(WEBSITE_RAPPER), changeFrequency: "monthly", priority: 1 },
        { url: absoluteUrl(WEBSITE_CONTACT), changeFrequency: "yearly", priority: 0.6 },
        ...CASE_STUDY_SLUGS.map((slug) => ({ url: absoluteUrl(WEBSITE_PROJECT(slug)), changeFrequency: "monthly" as const, priority: 0.8 })),
    ]
}
