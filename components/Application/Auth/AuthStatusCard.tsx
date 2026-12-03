import Link from "next/link"
import { ArrowLeftIcon, LockKeyholeIcon, ShieldAlertIcon, TriangleAlertIcon } from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import { getHttpStatusMeta, type HttpErrorCode } from "@/lib/httpStatus"
import { SITE } from "@/lib/site"
import { cn } from "@/lib/utils"
import { AUTH_LOGIN, WEBSITE_HOME } from "@/routes/WebsiteRoute"

type AuthStatusCardProps = {
    status: HttpErrorCode | number
    title?: string
    description?: string
    digest?: string
    onRetry?: () => void
}

const ICONS = {
    401: LockKeyholeIcon,
    403: ShieldAlertIcon,
} as const

// Centered light status card matching AuthLayout and LoginFlow.
export default function AuthStatusCard({ status, title, description, digest, onRetry }: AuthStatusCardProps) {
    const meta = getHttpStatusMeta(status)
    const Icon = ICONS[meta.code as keyof typeof ICONS] ?? TriangleAlertIcon
    const isDanger = meta.code >= 500 || meta.code === 403

    return (
        <div className="w-full max-w-sm">
            <div className="rounded-2xl border border-border bg-background p-6 text-center shadow-sm sm:p-8">
                <div className="flex flex-col items-center">
                    <span
                        className={cn(
                            "mb-4 flex size-11 items-center justify-center rounded-full",
                            isDanger ? "bg-destructive/10 text-destructive" : "bg-muted text-muted-foreground"
                        )}
                    >
                        <Icon className="size-5" aria-hidden />
                    </span>

                    <span
                        className={cn(
                            "mb-2 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium tracking-wider uppercase",
                            isDanger
                                ? "border-destructive/20 bg-destructive/10 text-destructive"
                                : "border-border bg-muted text-muted-foreground"
                        )}
                    >
                        <span>{meta.code}</span>
                        <span aria-hidden>·</span>
                        <span>{meta.label}</span>
                    </span>

                    <h1 className="text-xl font-semibold tracking-tight">{title ?? `${meta.titleLead}${meta.titleAccent}`}</h1>
                    <p className="mt-1.5 text-sm text-muted-foreground">{description ?? meta.description}</p>

                    {digest && (
                        <p className="mt-3 rounded-md bg-muted px-2.5 py-1 font-mono text-xs text-muted-foreground">
                            Ref: {digest}
                        </p>
                    )}

                    <div className="mt-6 flex w-full flex-col gap-2">
                        {onRetry ? (
                            <Button size="lg" className="h-10 w-full" onClick={onRetry}>
                                Try again
                            </Button>
                        ) : (
                            <Link href={AUTH_LOGIN} className={cn(buttonVariants({ size: "lg" }), "h-10 w-full")}>
                                Back to sign in
                            </Link>
                        )}
                        {onRetry && (
                            <Link href={AUTH_LOGIN} className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-10 w-full")}>
                                Back to sign in
                            </Link>
                        )}
                    </div>
                </div>
            </div>

            <Link href={WEBSITE_HOME} className="mt-6 flex items-center justify-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
                <ArrowLeftIcon className="size-4" aria-hidden /> Back to {SITE.name}
            </Link>
        </div>
    )
}
