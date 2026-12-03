import Link from "next/link"
import type { ComponentType, ReactNode } from "react"
import { buttonVariants } from "@/components/ui/button"
import { getHttpStatusMeta } from "@/lib/httpStatus"
import { cn } from "@/lib/utils"

type Action = { label: string; href?: string; onClick?: () => void }

type AdminEmptyStateProps = {
    icon: ComponentType<{ className?: string }>
    title: string
    description?: ReactNode
    statusCode?: number
    tone?: "neutral" | "danger"
    action?: Action
    secondaryAction?: Action
    className?: string
}

function ActionControl({ action, variant = "outline" }: { action: Action; variant?: "default" | "outline" | "ghost" }) {
    if (action.href) {
        return (
            <Link href={action.href} className={cn(buttonVariants({ variant }))}>
                {action.label}
            </Link>
        )
    }
    return (
        <button type="button" onClick={action.onClick} className={cn(buttonVariants({ variant }))}>
            {action.label}
        </button>
    )
}

// Empty / error / status placeholder used across admin screens.
const AdminEmptyState = ({
    icon: Icon,
    title,
    description,
    statusCode,
    tone = "neutral",
    action,
    secondaryAction,
    className,
}: AdminEmptyStateProps) => {
    const statusMeta = typeof statusCode === "number" && statusCode >= 400 ? getHttpStatusMeta(statusCode) : null

    return (
        <div className={cn("flex flex-col items-center justify-center px-6 py-14 text-center", className)}>
            <span
                className={cn(
                    "mb-4 flex size-12 items-center justify-center rounded-full",
                    tone === "danger" ? "bg-destructive/10 text-destructive" : "bg-muted text-muted-foreground"
                )}
            >
                <Icon className="size-5" aria-hidden />
            </span>

            {statusMeta && (
                <span
                    className={cn(
                        "mb-2 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium tracking-wider uppercase",
                        tone === "danger"
                            ? "border-destructive/20 bg-destructive/10 text-destructive"
                            : "border-border bg-muted text-muted-foreground"
                    )}
                >
                    <span>{statusMeta.code}</span>
                    <span aria-hidden>·</span>
                    <span>{statusMeta.label}</span>
                </span>
            )}

            <h2 className="text-base font-semibold">{title}</h2>
            {description && <div className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</div>}
            {(action || secondaryAction) && (
                <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
                    {action && <ActionControl action={action} />}
                    {secondaryAction && <ActionControl action={secondaryAction} variant="ghost" />}
                </div>
            )}
        </div>
    )
}

export default AdminEmptyState
