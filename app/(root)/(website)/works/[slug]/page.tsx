import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Suspense } from "react"
import BackLink from "@/components/Application/Website/portfolio/BackLink"
import LocalNav from "@/components/Application/Website/portfolio/LocalNav"
import NextProject from "@/components/Application/Website/project/NextProject"
import ProjectDetails from "@/components/Application/Website/project/ProjectDetails"
import ProjectChallenge from "@/components/Application/Website/project/ProjectChallenge"
import ProjectHero from "@/components/Application/Website/project/ProjectHero"
import ProjectOverview from "@/components/Application/Website/project/ProjectOverview"
import ProjectReflection from "@/components/Application/Website/project/ProjectReflection"
import ProjectResearch from "@/components/Application/Website/project/ProjectResearch"
import ProjectResults from "@/components/Application/Website/project/ProjectResults"
import ProjectScreens from "@/components/Application/Website/project/ProjectScreens"
import { CASE_STUDY_SLUGS, getNextProject, getProject } from "@/lib/content/projects"
import { WEBSITE_PROJECT } from "@/routes/WebsiteRoute"

// Every project with a case study is prerendered. Cache Components needs at
// least one slug here (and `dynamicParams` isn't available with it): any
// other slug renders on request and ends in notFound().
export function generateStaticParams() {
    return CASE_STUDY_SLUGS.map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: PageProps<"/works/[slug]">): Promise<Metadata> {
    const { slug } = await params
    const project = getProject(slug)
    if (!project?.caseStudy) return { title: "Project not found", robots: { index: false } }
    // The summary's line break is layout, not content.
    const description = project.caseStudy.summary.replace(/\s*\n\s*/g, " ")
    return {
        title: project.name,
        description,
        alternates: { canonical: WEBSITE_PROJECT(slug) },
        openGraph: { title: project.name, description, url: WEBSITE_PROJECT(slug) },
    }
}

// A project case study, built from the Figma "PROJECT — Case study template"
// frame, top to bottom:
//   local nav · name + summary · facts · overview · [campaign details] ·
//   key screens + feature rows · challenge · research · results ·
//   reflection · next project
// Static; the rail, the countdown and the cursor glow are small client
// islands. Content: lib/content/projects.ts — each study picks its showcase
// (phone rail or laptop), palette and nav title there, so a new project is a
// content entry, not a new page.
//
// Every section is keyed off the slug, so the whole study sits inside the
// Suspense boundary and the page itself never awaits `params`: with Partial
// Prefetching on, reading URL data in the shell would tie the shared App
// Shell to one URL ("URL data outside of Suspense"). See
// node_modules/next/dist/docs/01-app/02-guides/adopting-partial-prefetching.md.
// The known slugs are prerendered, so the fallback only ever shows while an
// unknown slug streams in on its way to the 404 — it just holds the page's
// height so the footer doesn't jump.
export default function ProjectPage({ params }: PageProps<"/works/[slug]">) {
    return (
        <Suspense fallback={<div aria-hidden className="min-h-svh" />}>
            <ProjectCaseStudy params={params} />
        </Suspense>
    )
}

async function ProjectCaseStudy({ params }: Pick<PageProps<"/works/[slug]">, "params">) {
    const { slug } = await params
    const project = getProject(slug)
    if (!project?.caseStudy) notFound()
    const study = project.caseStudy
    const next = getNextProject(slug)

    return (
        <>
            <LocalNav
                label={`${project.name} sections`}
                // A back control that takes the title slot and always returns to
                // the Works page — a case study's natural parent.
                back={<BackLink />}
                // Same order as the sections below (the scroll-spy walks this
                // list in document order), i.e. the designs' local nav.
                items={[
                    { id: "overview", label: "Overview" },
                    { id: "design", label: "Design" },
                    { id: "challenge", label: "Challenge" },
                    { id: "process", label: "Research" },
                    { id: "results", label: "Results" },
                ]}
                // Jump straight to the next project's case study (a route href →
                // LocalNav renders it as a prefetched <Link>). When the next
                // project has no study yet (e.g. The QA), there's no page to go
                // to, so it falls back to the bottom teaser ("coming soon")
                // rather than a dead link; with no next at all, to the top.
                cta={{ label: "Next project", href: next?.caseStudy ? WEBSITE_PROJECT(next.slug) : next ? "#next-project" : "#overview" }}
            />
            <ProjectHero project={project} />
            <ProjectOverview overview={study.overview} palette={study.palette} />
            {study.details && <ProjectDetails details={study.details} />}
            <ProjectScreens screens={study.screens} projectName={project.name} />
            <ProjectChallenge challenge={study.challenge} />
            <ProjectResearch research={study.research} />
            <ProjectResults results={study.results} palette={study.palette} />
            <ProjectReflection reflection={study.reflection} />
            {next && <NextProject project={next} />}
        </>
    )
}
