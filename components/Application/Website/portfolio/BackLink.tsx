import Link from "next/link"
import { WEBSITE_WORKS } from "@/routes/WebsiteRoute"

// The back control for a case study's local nav. A case study's natural parent
// is the Works page, so it always returns there — the same destination however
// the visitor arrived (from Works, from another study's "Next project" teaser,
// or on a direct entry). A route <Link>, so Next handles the navigation and
// scroll restore; RouteSync drops any in-flight Lenis glide on the change.
export default function BackLink() {
    return (
        <Link
            href={WEBSITE_WORKS}
            aria-label="Back to Works"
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
            Works
        </Link>
    )
}
