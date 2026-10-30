import type { Metadata } from "next"
import DesignerHero from "@/components/Application/Website/designer/DesignerHero"
import InterfaceShowcase from "@/components/Application/Website/designer/InterfaceShowcase"
import ShowTime from "@/components/Application/Website/designer/ShowTime"
import { DESIGNER_CONTENT as content } from "@/lib/content/designer"
import { WEBSITE_DESIGNER } from "@/routes/WebsiteRoute"

export const metadata: Metadata = {
    title: content.meta.title,
    description: content.meta.description,
    alternates: { canonical: WEBSITE_DESIGNER },
    openGraph: { title: content.meta.title, description: content.meta.description, url: WEBSITE_DESIGNER },
}

// Built from the Figma "HOME" frame: profile device · interfaces carousel ·
// "show time" desktop. Fully static (prerendered); the interactive parts are
// small client islands. Copy and images: lib/content/designer.ts.
export default function DesignerPage() {
    return (
        <div className="pb-16 sm:pb-24">
            <DesignerHero />
            <InterfaceShowcase />
            <ShowTime />
        </div>
    )
}
