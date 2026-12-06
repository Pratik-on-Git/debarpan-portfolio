"use client"

import { useRef, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { cn } from "@/lib/utils"
import { SITE } from "@/lib/site"
import { NAV, isActive } from "./HeaderNav"
import ThemeToggle from "./ThemeToggle"

// The header's phone/tablet menu: a three-line button on the right of the bar
// that opens a drawer from the right edge holding the same NAV as the desktop
// pill plus the light/dark switch. Shown below `lg`, which is exactly where
// the header used to wrap to two rows to fit the pill — so the bar is now one
// tidy row at every width.
//
// Built on the shared Sheet (Base UI dialog), so focus trapping, Escape and
// the page scroll lock come for free — and because Base UI locks scroll by
// setting `overflow-y: hidden` on <html>, ScrollLockSync pauses Lenis while
// the drawer is open (see the smooth-scrolling notes in CLAUDE.md).
//
// The popup is portaled to <body>, i.e. outside the portfolio subtree, so it
// carries its own `data-site="portfolio"` marker: the `pf-*` tokens live on
// :root and would resolve anyway, but the marker also opts the drawer into the
// theme cross-fade and shadcn's scoped `dark:` variant, so it changes colour
// with the rest of the site instead of snapping.
//
// `pathname` prop: null renders the static fallback (no active item).
// Omitted: reads the live path.
export default function HeaderMenu(props: { pathname?: string | null }) {
    return "pathname" in props ? <Menu pathname={props.pathname ?? null} /> : <LiveMenu />
}

function LiveMenu() {
    return <Menu pathname={usePathname()} />
}

function Menu({ pathname }: { pathname: string | null }) {
    // Closing on navigation is derived rather than run from an effect: the
    // drawer remembers the path it was opened on, so any route change (a link
    // below, but also back/forward) makes it closed on the very next render,
    // with no cascading setState. The pathname is part of the state because
    // the Suspense fallback renders with `null` before the live path arrives.
    const [state, setState] = useState<{ open: boolean; at: string | null }>({ open: false, at: null })
    const open = state.open && state.at === pathname

    // Open on the close button rather than Base UI's default (the first
    // tabbable element), which here is the email link — an odd first stop,
    // and one that would read as "mailto" to a screen reader before the menu.
    const closeRef = useRef<HTMLButtonElement>(null)

    return (
        <Sheet open={open} onOpenChange={(next) => setState({ open: next, at: pathname })}>
            <SheetTrigger
                render={
                    <button
                        type="button"
                        aria-label={open ? "Close menu" : "Open menu"}
                        className={cn(
                            "pf-toggle-surface group pointer-events-auto grid size-11 shrink-0 place-items-center rounded-full",
                            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pf-lilac"
                        )}
                    />
                }
            >
                <MenuGlyph open={open} />
            </SheetTrigger>

            <SheetContent
                data-site="portfolio"
                showCloseButton={false}
                initialFocus={closeRef}
                className={cn(
                    "w-[min(20rem,86vw)] gap-0 border-l border-pf-line bg-pf-card text-pf-ink sm:max-w-none",
                    "rounded-l-[28px] p-6 shadow-[var(--pf-capsule-shadow)]"
                )}
            >
                <SheetTitle className="sr-only">Menu</SheetTitle>

                <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                        <p className="truncate text-base leading-[1.3] font-medium tracking-[-0.025em] text-pf-cream">{SITE.name}</p>
                        <a href={`mailto:${SITE.email}`} className="mt-1 block truncate text-sm tracking-[-0.025em] text-pf-dim transition-colors hover:text-pf-cream">
                            {SITE.email}
                        </a>
                    </div>
                    <SheetClose
                        render={
                            <button
                                ref={closeRef}
                                type="button"
                                aria-label="Close menu"
                                className={cn(
                                    "pf-toggle-surface grid size-11 shrink-0 place-items-center rounded-full text-pf-cream",
                                    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pf-lilac"
                                )}
                            />
                        }
                    >
                        <CloseGlyph />
                    </SheetClose>
                </div>

                <nav aria-label="Main" className="mt-8">
                    <ul className="flex flex-col gap-1">
                        {NAV.map((item) => {
                            const active = isActive(pathname, item.href)
                            return (
                                <li key={item.href}>
                                    {/* A plain <Link>, not SheetClose. SheetClose is a
                                        button, and giving it a <Link> to render made Base
                                        UI either warn that the element it was handed is
                                        not a native <button>, or — with nativeButton
                                        false — put role="button" on the <a>, which takes
                                        the link out of the accessibility tree as a link:
                                        a screen reader would announce "Home, button",
                                        and aria-current="page" would sit on a button.
                                        Navigating already closes the drawer by itself
                                        (the derived `open` above), so the only thing the
                                        close was still buying is the tap that doesn't
                                        navigate — the current page's own link — and that
                                        is one onClick. */}
                                    <Link
                                        href={item.href}
                                        aria-current={active ? "page" : undefined}
                                        onClick={() => setState({ open: false, at: pathname })}
                                        className={cn(
                                            "flex items-center justify-between rounded-2xl px-4 py-3.5 text-xl tracking-[-0.015em] transition-colors duration-200",
                                            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pf-lilac",
                                            active ? "bg-pf-raised font-medium text-pf-cream" : "text-pf-dim hover:bg-pf-pill hover:text-pf-cream"
                                        )}
                                    >
                                        {item.label}
                                        {/* A lilac dot marks the current page, since
                                            the raised capsule alone is subtle here. */}
                                        {active ? <span aria-hidden className="size-1.5 rounded-full bg-pf-lilac" /> : null}
                                    </Link>
                                </li>
                            )
                        })}
                    </ul>
                </nav>

                <div className="mt-8 border-t border-pf-line pt-6">
                    <p className="text-sm tracking-[-0.015em] text-pf-muted">Appearance</p>
                    <ThemeToggle className="mt-3" />
                </div>
            </SheetContent>
        </Sheet>
    )
}

// Three lines that fold into a cross while the drawer is open: the top and
// bottom bars slide to the middle and cross, the middle one fades out. Same
// expo ease as the rest of the site's micro-interactions.
const BAR = "absolute h-px w-5 rounded-full bg-pf-cream transition-[translate,rotate,opacity] duration-500 ease-(--ease-pf)"

function MenuGlyph({ open }: { open: boolean }) {
    return (
        <span aria-hidden className="relative grid size-6 place-items-center">
            <span className={cn(BAR, open ? "translate-y-0 rotate-45" : "-translate-y-1.5")} />
            <span className={cn(BAR, open ? "opacity-0" : "opacity-100")} />
            <span className={cn(BAR, open ? "translate-y-0 -rotate-45" : "translate-y-1.5")} />
        </span>
    )
}

function CloseGlyph() {
    return (
        <span aria-hidden className="relative grid size-6 place-items-center">
            <span className={cn(BAR, "rotate-45")} />
            <span className={cn(BAR, "-rotate-45")} />
        </span>
    )
}
