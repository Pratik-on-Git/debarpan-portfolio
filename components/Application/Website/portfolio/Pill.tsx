import Link from "next/link"
import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

type PillVariant = "primary" | "solid" | "ghost"
type PillSize = "md" | "sm"

// Press: a quick 2% squeeze (scale), released with the shared expo ease.
//
// The filled pills keep their blue in both themes, so their label stays the
// design's cream; the ghost pill is see-through, so its label is the page's
// own ink and flips with the theme.
const BASE =
    "inline-flex shrink-0 items-center justify-center rounded-full font-medium whitespace-nowrap transition-[filter,background-color,border-color,scale] duration-300 ease-(--ease-pf) active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pf-lilac"

const VARIANTS: Record<PillVariant, string> = {
    // #4A48C2 → #8A88D3
    primary: "pf-button-gradient text-pf-accent-ink hover:brightness-110 active:brightness-95",
    // #1D1AEB ("Hire me" in the local nav and the closing CTA)
    solid: "bg-pf-blue text-pf-accent-ink hover:bg-[#3330f2] active:bg-[#1714d0]",
    ghost: "border border-pf-edge bg-[var(--pf-ghost-fill)] text-pf-ink hover:border-pf-dim hover:bg-[var(--pf-ghost-hover)]",
}

const SIZES: Record<PillSize, string> = {
    // 56px buttons ("View Project", "Start a project")
    md: "h-14 px-10 text-base sm:px-[50px]",
    // 36px local-nav button ("Hire me")
    sm: "h-9 px-[18px] text-sm",
}

// Pill buttons from the design, as classes so they can style a <Link>, an <a>
// or a <button> alike.
export const pillClassName = ({ variant = "primary", size = "md", className }: { variant?: PillVariant; size?: PillSize; className?: string } = {}) =>
    cn(BASE, VARIANTS[variant], SIZES[size], className)

// Button text that rolls on hover (see `.pf-label` in globals.css): the label
// slides up and an identical copy follows from below. Plain strings only.
export const PillLabel = ({ children }: { children: string }) => (
    <span className="pf-label" data-text={children}>
        <span>{children}</span>
    </span>
)

// A project's call to action. Case studies aren't online yet for some
// projects, so without an href it renders the same pill, dimmed and inert,
// saying so ("Still Cooking" by default) — never a dead link.
//
// Site routes ("/works/…") navigate in place with <Link>; anything
// else (an external case study) opens in a new tab.
export function ProjectButton({
    href,
    label,
    pendingLabel = "Still Cooking",
    className,
}: {
    href?: string
    label: string
    pendingLabel?: string
    className?: string
}) {
    if (href?.startsWith("/")) {
        return (
            <Link href={href} className={pillClassName({ className })}>
                <PillLabel>{label}</PillLabel>
            </Link>
        )
    }
    if (href) {
        return (
            <a href={href} target="_blank" rel="noopener noreferrer" className={pillClassName({ className })}>
                <PillLabel>{label}</PillLabel>
            </a>
        )
    }
    return (
        <span aria-disabled="true" title="Case study coming soon" className={pillClassName({ className: cn("cursor-default opacity-80 hover:brightness-100 active:scale-100", className) })}>
            {pendingLabel}
        </span>
    )
}

// "View case study ›" text link; same coming-soon treatment without an href.
export function ChevronLink({ href, children, className }: { href?: string; children: ReactNode; className?: string }) {
    // `py-2.5 -my-2.5` grows the hit area of an 18px text link to ~46px tall
    // without changing where it sits in a row.
    const classes = cn("inline-flex items-center gap-1 py-2.5 -my-2.5 text-lg tracking-[-0.015em] text-pf-lilac", className)
    if (!href) {
        return (
            <span aria-disabled="true" title="Coming soon" className={cn(classes, "opacity-60")}>
                {children} <span aria-hidden>›</span>
                <span className="sr-only"> (coming soon)</span>
            </span>
        )
    }
    const external = /^https?:/.test(href)
    const content = (
        <>
            {children} <span aria-hidden className="transition-transform group-hover/chev:translate-x-0.5">›</span>
        </>
    )
    // Same-page anchors stay plain <a> so Lenis glides to them (see PageHero).
    if (external || href.startsWith("#")) {
        return (
            <a href={href} className={cn("group/chev hover:underline hover:underline-offset-4", classes)} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                {content}
            </a>
        )
    }
    return (
        <Link href={href} className={cn("group/chev hover:underline hover:underline-offset-4", classes)}>
            {content}
        </Link>
    )
}
