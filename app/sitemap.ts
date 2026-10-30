import type { MetadataRoute } from "next"
import { absoluteUrl } from "@/lib/site"
import { WEBSITE_CONTACT, WEBSITE_DESIGNER, WEBSITE_RAPPER } from "@/routes/WebsiteRoute"

// Public pages only. "/" redirects to /designer, so it isn't listed.
export default function sitemap(): MetadataRoute.Sitemap {
    return [
        { url: absoluteUrl(WEBSITE_DESIGNER), changeFrequency: "monthly", priority: 1 },
        { url: absoluteUrl(WEBSITE_RAPPER), changeFrequency: "monthly", priority: 1 },
        { url: absoluteUrl(WEBSITE_CONTACT), changeFrequency: "yearly", priority: 0.6 },
    ]
}
