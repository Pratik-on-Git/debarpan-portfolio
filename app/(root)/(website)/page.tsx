import type { Metadata } from "next"
import DesignerHero from "@/components/Application/Website/designer/DesignerHero"
import ExperienceStats from "@/components/Application/Website/designer/ExperienceStats"
import Highlights from "@/components/Application/Website/designer/Highlights"
import Process from "@/components/Application/Website/designer/Process"
import ContactCta from "@/components/Application/Website/portfolio/ContactCta"
import LocalNav from "@/components/Application/Website/portfolio/LocalNav"
import { DESIGNER_CONTENT as content } from "@/lib/content/designer"
import { WEBSITE_CONTACT_FOR, WEBSITE_HOME } from "@/routes/WebsiteRoute"

export const metadata: Metadata = {
    title: content.meta.title,
    description: content.meta.description,
    alternates: { canonical: WEBSITE_HOME },
    openGraph: { title: content.meta.title, description: content.meta.description, url: WEBSITE_HOME },
}

// The home page ("/"; the old /designer redirects here). Built from the
// Figma "HOME — Apple style" frame, top to bottom:
//   local nav · overview (hero device) · experience (figures) · work
//   (highlights gallery) · process · closing CTA
// Fully static (prerendered); the interactive parts are small client islands
// and the motion is CSS driven by data attributes (see app/globals.css).
// Copy and images: lib/content/designer.ts.
export default function HomePage() {
    return (
        <>
            <LocalNav
                label={`${content.localNav.label} sections`}
                items={content.localNav.items}
                cta={{ label: content.localNav.cta, href: WEBSITE_CONTACT_FOR("designer") }}
                ctaVariant="solid"
                ctaFloatMobile
            />
            <DesignerHero />
            <ExperienceStats />
            <Highlights />
            <Process />
            <ContactCta source="designer" title={content.cta.title} accent={content.cta.accent} lead={content.cta.lead} label={content.cta.label} />
        </>
    )
}
