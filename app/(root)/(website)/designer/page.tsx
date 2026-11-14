import type { Metadata } from "next"
import About from "@/components/Application/Website/designer/About"
import Anatomy from "@/components/Application/Website/designer/Anatomy"
import CloserLook from "@/components/Application/Website/designer/CloserLook"
import DesignerHero from "@/components/Application/Website/designer/DesignerHero"
import ExperienceStats from "@/components/Application/Website/designer/ExperienceStats"
import Highlights from "@/components/Application/Website/designer/Highlights"
import LocalNav from "@/components/Application/Website/designer/LocalNav"
import Process from "@/components/Application/Website/designer/Process"
import SelectedWork from "@/components/Application/Website/designer/SelectedWork"
import ContactCta from "@/components/Application/Website/portfolio/ContactCta"
import { DESIGNER_CONTENT as content } from "@/lib/content/designer"
import { WEBSITE_DESIGNER } from "@/routes/WebsiteRoute"

export const metadata: Metadata = {
    title: content.meta.title,
    description: content.meta.description,
    alternates: { canonical: WEBSITE_DESIGNER },
    openGraph: { title: content.meta.title, description: content.meta.description, url: WEBSITE_DESIGNER },
}

// The home page ("/" redirects here). Built from the Figma "HOME — Apple
// style" frame, top to bottom:
//   local nav · overview (hero device) · highlights carousel · closer look ·
//   layers · experience · selected work · process · about · closing CTA
// Fully static (prerendered); the interactive parts are small client islands.
// Copy and images: lib/content/designer.ts.
export default function DesignerPage() {
    return (
        <>
            <LocalNav />
            <DesignerHero />
            <Highlights />
            <CloserLook />
            <Anatomy />
            <ExperienceStats />
            <SelectedWork />
            <Process />
            <About />
            <ContactCta source="designer" title={content.cta.title} accent={content.cta.accent} lead={content.cta.lead} label={content.cta.label} />
        </>
    )
}
