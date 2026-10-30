"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { WEBSITE_CONTACT, WEBSITE_DESIGNER, WEBSITE_RAPPER } from "@/routes/WebsiteRoute"

const NAV = [
    { href: WEBSITE_DESIGNER, label: "Designer" },
    { href: WEBSITE_RAPPER, label: "Rapper" },
    { href: WEBSITE_CONTACT, label: "Contact" },
]

const isActive = (pathname: string | null, href: string) => Boolean(pathname) && (pathname === href || pathname!.startsWith(`${href}/`))

// `pathname` prop: null renders the static fallback (no active item).
// Omitted: reads the live path.
export default function HeaderNav(props: { pathname?: string | null }) {
    return "pathname" in props ? <NavPill pathname={props.pathname ?? null} /> : <LiveNav />
}

function LiveNav() {
    return <NavPill pathname={usePathname()} />
}

// Three equal segments in a cream pill; the active one is a black capsule.
// Fits phones too (≥ 320px), so there's no separate mobile menu.
function NavPill({ pathname }: { pathname: string | null }) {
    return (
        <nav aria-label="Main" className="w-full lg:w-[30.4rem]">
            <ul className="grid h-12 grid-cols-3 rounded-full bg-pf-pill p-1 shadow-[0_1px_0_rgba(0,0,0,0.03)] sm:h-14">
                {NAV.map((item) => {
                    const active = isActive(pathname, item.href)
                    return (
                        <li key={item.href} className="flex">
                            <Link
                                href={item.href}
                                aria-current={active ? "page" : undefined}
                                className={cn(
                                    "flex flex-1 items-center justify-center rounded-full text-[15px] tracking-[-0.01em] text-[#1f1f1f] transition-colors duration-200 sm:text-base",
                                    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black",
                                    active ? "bg-black text-white" : "hover:bg-black/[0.05]"
                                )}
                            >
                                {item.label}
                            </Link>
                        </li>
                    )
                })}
            </ul>
        </nav>
    )
}
