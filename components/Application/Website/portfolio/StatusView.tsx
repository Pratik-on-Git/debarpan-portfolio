import { useId } from "react"
import Link from "next/link"
import { getHttpStatusMeta, type HttpErrorCode } from "@/lib/httpStatus"
import { cn } from "@/lib/utils"
import { AUTH_LOGIN, WEBSITE_CONTACT, WEBSITE_HOME, WEBSITE_WORKS } from "@/routes/WebsiteRoute"
import { PillLabel, pillClassName } from "./Pill"
import { PAGE_FRAME } from "./Section"

export type StatusAction = {
    label: string
    href?: string
    onClick?: () => void
    variant?: "primary" | "solid" | "ghost"
}

export type StatusViewProps = {
    status: HttpErrorCode | number
    titleLead?: string
    titleAccent?: string
    description?: string
    digest?: string
    actions?: StatusAction[]
    onRetry?: () => void
    // global-error.tsx renders outside the App Router context, so navigation
    // falls back to plain <a> anchors for a clean full document reload.
    useHardLinks?: boolean
    className?: string
}

function defaultActions(code: HttpErrorCode, onRetry?: () => void): StatusAction[] {
    if (onRetry) {
        return [
            { label: "Try again", onClick: onRetry, variant: "primary" },
            { label: "Go home", href: WEBSITE_HOME, variant: "ghost" },
            { label: "Contact", href: WEBSITE_CONTACT, variant: "ghost" },
        ]
    }
    switch (code) {
        case 401:
            return [
                { label: "Sign in", href: AUTH_LOGIN, variant: "primary" },
                { label: "Go home", href: WEBSITE_HOME, variant: "ghost" },
            ]
        case 403:
            return [
                { label: "Go home", href: WEBSITE_HOME, variant: "primary" },
                { label: "Contact", href: WEBSITE_CONTACT, variant: "ghost" },
            ]
        case 404:
            return [
                { label: "Home", href: WEBSITE_HOME, variant: "primary" },
                { label: "Works", href: WEBSITE_WORKS, variant: "ghost" },
                { label: "Contact", href: WEBSITE_CONTACT, variant: "ghost" },
            ]
        default:
            return [
                { label: "Go home", href: WEBSITE_HOME, variant: "primary" },
                { label: "Works", href: WEBSITE_WORKS, variant: "ghost" },
                { label: "Contact", href: WEBSITE_CONTACT, variant: "ghost" },
            ]
    }
}

// Portfolio status showcase matching PageHero / CARD / Pill tokens across both
// dark and light themes. Kept as a Server Component so not-found / forbidden /
// unauthorized boundaries ship zero extra client JS.
export default function StatusView({
    status,
    titleLead,
    titleAccent,
    description,
    digest,
    actions,
    onRetry,
    useHardLinks = false,
    className,
}: StatusViewProps) {
    const headingId = useId()
    const meta = getHttpStatusMeta(status)
    const lead = titleLead ?? meta.titleLead
    const accent = titleAccent ?? meta.titleAccent
    const body = description ?? meta.description
    const resolvedActions = actions ?? defaultActions(meta.code, onRetry)
    const gradientClass = meta.tone === "warm" ? "pf-text-gradient-warm" : "pf-text-gradient"

    return (
        <section aria-labelledby={headingId} className={cn(PAGE_FRAME, "pt-6 pb-16 sm:pt-16 sm:pb-24 lg:pt-20 lg:pb-28", className)}>
            <div className="relative isolate overflow-hidden rounded-[28px] border border-pf-line bg-pf-canvas px-6 py-14 sm:rounded-[50px] sm:px-12 sm:py-20 lg:px-[100px] lg:py-24">
                <div aria-hidden="true" className="pf-glow-page absolute inset-0 -z-10" />
                <div className="grid gap-10 lg:grid-cols-[1fr_auto] lg:items-end">
                    <div className="flex flex-col items-start">
                        <p className="inline-flex items-center gap-2.5 font-mono text-sm font-medium tracking-[0.14em] text-pf-lilac uppercase sm:text-base">
                            <span>{meta.code}</span>
                            <span aria-hidden="true" className="text-pf-edge">
                                /
                            </span>
                            <span>{meta.label}</span>
                        </p>

                        <h1
                            id={headingId}
                            className="mt-5 text-[clamp(2.75rem,6vw,4.75rem)] leading-[1.02] font-medium tracking-[-0.04em] text-balance text-pf-ink"
                        >
                            {lead}
                            <span className={gradientClass}>{accent}</span>
                        </h1>

                        <p className="mt-6 max-w-xl text-[clamp(1.125rem,1.9vw,1.5rem)] leading-[1.25] tracking-[-0.015em] text-pretty text-pf-muted">
                            {body}
                        </p>

                        {digest && (
                            <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-pf-line bg-pf-pill px-3.5 py-1.5 font-mono text-xs text-pf-subtle">
                                Ref: {digest}
                            </p>
                        )}

                        {resolvedActions.length > 0 && (
                            <div className="mt-10 flex flex-wrap gap-4">
                                {resolvedActions.map((action, index) => {
                                    const variant = action.variant ?? (index === 0 ? "primary" : "ghost")
                                    const classes = pillClassName({ variant })

                                    if (action.onClick) {
                                        return (
                                            <button key={action.label} type="button" onClick={action.onClick} className={classes}>
                                                <PillLabel>{action.label}</PillLabel>
                                            </button>
                                        )
                                    }

                                    const href = action.href ?? WEBSITE_HOME
                                    if (useHardLinks || !href.startsWith("/")) {
                                        return (
                                            <a key={action.label} href={href} className={classes}>
                                                <PillLabel>{action.label}</PillLabel>
                                            </a>
                                        )
                                    }

                                    return (
                                        <Link key={action.label} href={href} className={classes}>
                                            <PillLabel>{action.label}</PillLabel>
                                        </Link>
                                    )
                                })}
                            </div>
                        )}
                    </div>

                    <p
                        aria-hidden="true"
                        className="hidden select-none font-mono text-[clamp(6rem,11vw,9.5rem)] leading-none font-medium tracking-[-0.06em] text-pf-ink/[0.06] lg:block"
                    >
                        {meta.code}
                    </p>
                </div>
            </div>
        </section>
    )
}
