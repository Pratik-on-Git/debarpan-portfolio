"use client"

import { useSyncExternalStore } from "react"
import { useRouter } from "next/navigation"
import { getPreviousLocation, getServerPreviousLocation, subscribePreviousLocation } from "@/lib/navHistory"
import { getProject } from "@/lib/content/projects"
import { WEBSITE_CONTACT, WEBSITE_HOME, WEBSITE_RAPPER, WEBSITE_WORKS } from "@/routes/WebsiteRoute"

// Names the page a back control returns to, from the in-app path it came from.
// A case study's natural parent is the Works page, so an unknown or missing
// origin (a direct entry) falls back there.
function describeOrigin(path: string | null): { label: string; href: string } {
    const clean = (path ?? "").split(/[?#]/)[0]
    if (clean === WEBSITE_HOME) return { label: "Home", href: WEBSITE_HOME }
    if (clean === WEBSITE_RAPPER) return { label: "Rapper", href: WEBSITE_RAPPER }
    if (clean === WEBSITE_CONTACT) return { label: "Contact", href: WEBSITE_CONTACT }
    if (clean.startsWith(`${WEBSITE_WORKS}/`)) {
        // Came from another case study (e.g. the "Next project" teaser) — name
        // that project, so "back" reads the way the visitor remembers it.
        const project = getProject(clean.slice(WEBSITE_WORKS.length + 1))
        if (project) return { label: project.name, href: clean }
    }
    return { label: "Works", href: WEBSITE_WORKS }
}

// A back control for a case study's local nav. It behaves like the browser's
// back button: when the visitor reached the study by navigating within the
// site, it goes back one entry (router.back), restoring their scroll position;
// its label names that page (Works, Home, another study). When they landed
// here directly — no in-app history — it links up to the Works page instead,
// never leaving the site.
//
// The previous location is client-only state (lib/navHistory), read through
// useSyncExternalStore so the server render and first hydration frame agree on
// the "Works" fallback and the real origin takes over once it's known.
export default function BackLink() {
    const router = useRouter()
    const previous = useSyncExternalStore(subscribePreviousLocation, getPreviousLocation, getServerPreviousLocation)
    const canGoBack = previous !== null
    const { label, href } = describeOrigin(previous)

    const onClick = () => {
        // Within-session history: go back for the browser's own restore (scroll
        // position, forward entry). Otherwise walk up to the parent page.
        if (canGoBack) router.back()
        else router.push(href)
    }

    return (
        <button
            type="button"
            onClick={onClick}
            aria-label={`Back to ${label}`}
            className="group -ml-1 inline-flex shrink-0 items-center gap-2 rounded-md px-1 py-1 text-base leading-[1.45] font-medium tracking-[-0.015em] text-pf-soft transition-colors duration-200 hover:text-pf-ink focus-visible:text-pf-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pf-lilac sm:text-xl"
        >
            <svg
                aria-hidden
                viewBox="0 0 24 24"
                className="size-5 transition-transform duration-300 ease-(--ease-pf) group-hover:-translate-x-0.5"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.75}
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <path d="M15 5l-7 7 7 7" />
            </svg>
            {label}
        </button>
    )
}
