"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import RollText from "@/components/Application/Website/portfolio/RollText"
import { cn } from "@/lib/utils"
import { WEBSITE_CONTACT, WEBSITE_HOME, WEBSITE_WORKS } from "@/routes/WebsiteRoute"

// The pill's items, in the design's order. Everything downstream (the grid,
// the active capsule, the phone layout) is derived from this list, so adding
// or removing an entry is the only edit a nav change needs.
export const NAV = [
    { href: WEBSITE_HOME, label: "Home" },
    { href: WEBSITE_WORKS, label: "Works" },
    { href: WEBSITE_CONTACT, label: "Contact" },
]

// A nav item owns its own path and everything below it ("/works" stays lit on
// "/works/hibiscus-district"). The home page is the one exception: "/" is a
// prefix of every path, so it only matches itself.
export const isActive = (pathname: string | null, href: string) => {
    if (!pathname) return false
    if (href === WEBSITE_HOME) return pathname === WEBSITE_HOME
    return pathname === href || pathname.startsWith(`${href}/`)
}

// `pathname` prop: null renders the static fallback (no active item).
// Omitted: reads the live path.
export default function HeaderNav(props: { pathname?: string | null }) {
    return "pathname" in props ? <NavPill pathname={props.pathname ?? null} /> : <LiveNav />
}

function LiveNav() {
    return <NavPill pathname={usePathname()} />
}

// Equal segments in a dark pill (#161616); the active one is a raised
// #212121 capsule in cream. Shown from `lg`, where the header is one row;
// below that the same NAV is served by the drawer (HeaderMenu). The column
// count follows NAV rather than being hardcoded.
function NavPill({ pathname }: { pathname: string | null }) {
    return (
        <nav aria-label="Main" className="w-full lg:w-[30.6rem]">
            <ul className="grid h-12 rounded-full bg-pf-pill p-1 sm:h-14" style={{ gridTemplateColumns: `repeat(${NAV.length}, minmax(0, 1fr))` }}>
                {NAV.map((item) => {
                    const active = isActive(pathname, item.href)
                    return (
                        <li key={item.href} className="flex">
                            <Link
                                href={item.href}
                                aria-current={active ? "page" : undefined}
                                className={cn(
                                    "flex flex-1 items-center justify-center rounded-full text-[15px] transition-colors duration-200 sm:text-base",
                                    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pf-lilac",
                                    active ? "bg-pf-raised font-medium text-pf-cream" : "text-pf-dim hover:text-pf-cream"
                                )}
                            >
                                <RollText>{item.label}</RollText>
                            </Link>
                        </li>
                    )
                })}
            </ul>
        </nav>
    )
}
