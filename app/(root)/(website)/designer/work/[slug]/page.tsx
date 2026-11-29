import type { Metadata } from "next"
import { notFound } from "next/navigation"
import LocalNav from "@/components/Application/Website/portfolio/LocalNav"
import NextProject from "@/components/Application/Website/project/NextProject"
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

export async function generateMetadata({ params }: PageProps<"/designer/work/[slug]">): Promise<Metadata> {
    const { slug } = await params
    const project = getProject(slug)
    if (!project?.caseStudy) return { title: "Project not found", robots: { index: false } }
    const description = project.caseStudy.summary
    return {
        title: project.name,
        description,
        alternates: { canonical: WEBSITE_PROJECT(slug) },
        openGraph: { title: project.name, description, url: WEBSITE_PROJECT(slug) },
    }
}

// A project case study, built from the Figma "PROJECT — Case study template"
// frame, top to bottom:
//   local nav · name + summary · facts · overview · challenge · research ·
//   key screens + feature rows · results · reflection · next project
// Static; the rail, the countdown and the cursor glow are small client
// islands. Content: lib/content/projects.ts.
export default async function ProjectPage({ params }: PageProps<"/designer/work/[slug]">) {
    const { slug } = await params
    const project = getProject(slug)
    if (!project?.caseStudy) notFound()
    const study = project.caseStudy
    const next = getNextProject(slug)

    return (
        <>
            <LocalNav
                label={`${project.name} sections`}
                title={project.name}
                items={[
                    { id: "overview", label: "Overview" },
                    { id: "challenge", label: "Challenge" },
                    { id: "process", label: "Process" },
                    { id: "design", label: "Design" },
                    { id: "results", label: "Results" },
                ]}
                cta={{ label: "Next project", href: next ? "#next-project" : "#overview" }}
            />
            <ProjectHero project={project} />
            <ProjectOverview overview={study.overview} />
            <ProjectChallenge challenge={study.challenge} />
            <ProjectResearch research={study.research} />
            <ProjectScreens screens={study.screens} projectName={project.name} />
            <ProjectResults results={study.results} />
            <ProjectReflection reflection={study.reflection} />
            {next && <NextProject project={next} />}
        </>
    )
}
