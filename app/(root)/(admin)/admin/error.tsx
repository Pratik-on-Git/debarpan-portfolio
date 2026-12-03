"use client"

import { useEffect } from "react"
import { TriangleAlertIcon } from "lucide-react"
import AdminEmptyState from "@/components/Application/Admin/AdminEmptyState"
import { resolveHttpStatus } from "@/lib/httpStatus"
import { ADMIN_DASHBOARD } from "@/routes/AdminPanelRoute"

export default function AdminError({
    error,
    retry,
    reset,
}: {
    error: unknown
    retry?: () => void
    reset?: () => void
}) {
    useEffect(() => {
        console.error(error)
    }, [error])

    const meta = resolveHttpStatus(error, 500)
    const digest =
        error && typeof error === "object" && "digest" in error && typeof (error as { digest?: unknown }).digest === "string"
            ? (error as { digest: string }).digest
            : undefined
    const handleRetry = retry ?? reset

    return (
        <div className="rounded-xl border border-border bg-background">
            <AdminEmptyState
                icon={TriangleAlertIcon}
                statusCode={meta.code}
                tone="danger"
                title={`${meta.titleLead}${meta.titleAccent}`}
                description={
                    <>
                        <p>{meta.description}</p>
                        {digest && <p className="mt-2 font-mono text-xs text-muted-foreground">Ref: {digest}</p>}
                    </>
                }
                action={meta.retryable && handleRetry ? { label: "Try again", onClick: () => handleRetry() } : { href: ADMIN_DASHBOARD, label: "Back to dashboard" }}
                secondaryAction={meta.retryable && handleRetry ? { href: ADMIN_DASHBOARD, label: "Back to dashboard" } : undefined}
            />
        </div>
    )
}
