import type { Metadata } from "next"
import ContactCta from "@/components/Application/Website/portfolio/ContactCta"
import WorksBrowser, { type WorkRow } from "@/components/Application/Website/works/WorksBrowser"
import WorksHero from "@/components/Application/Website/works/WorksHero"
import { DESIGNER_CONTENT } from "@/lib/content/designer"
import { PROJECTS, WORK_CATEGORIES } from "@/lib/content/projects"
import { WORKS_CONTENT as content } from "@/lib/content/works"
import { WEBSITE_PROJECT, WEBSITE_WORKS } from "@/routes/WebsiteRoute"

export const metadata: Metadata = {
    title: content.meta.title,
    description: content.meta.description,
    alternates: { canonical: WEBSITE_WORKS },
    openGraph: { title: content.meta.title, description: content.meta.description, url: WEBSITE_WORKS },
}

const CATEGORY_LABEL = new Map(WORK_CATEGORIES.map((category) => [category.id, category.label]))

// Every project with a case study and a blurb, in PROJECTS order — so a new
// study is still only a content entry in lib/content/projects.ts. The row's
// pills come from the project's primary category and its Status fact.
const ROWS: WorkRow[] = PROJECTS.flatMap((project) => {
    if (!(project.caseStudy && project.blurb)) return []
    const status = project.caseStudy.facts.find((fact) => fact.label === "Status")
    return [
        {
            slug: project.slug,
            name: project.name,
            category: CATEGORY_LABEL.get(project.category) ?? "",
            status: status && { value: status.value, tone: status.tone },
            categories: [project.category, ...(project.alsoIn ?? [])],
            href: WEBSITE_PROJECT(project.slug),
        },
    ]
})

// The Works index, built from the Figma "WORK" frame, top to bottom:
//   local nav (category filters + "Hire me") · hero collage · project rows ·
//   closing CTA (headline and buttons only, 150px band)
// Fully static: the filter is a small client island (WorksBrowser) with the
// server-rendered hero passed through it. Copy: lib/content/works.ts.
export default function WorksPage() {
    return (
        <>
            <WorksBrowser hero={<WorksHero />} rows={ROWS} />
            <ContactCta source="designer" title={DESIGNER_CONTENT.cta.title} accent={DESIGNER_CONTENT.cta.accent} label={DESIGNER_CONTENT.cta.label} band="tight" />
        </>
    )
}
