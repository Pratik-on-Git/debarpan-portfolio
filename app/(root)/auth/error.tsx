"use client"

import { useEffect } from "react"
import AuthStatusCard from "@/components/Application/Auth/AuthStatusCard"
import { resolveHttpStatus } from "@/lib/httpStatus"

export default function AuthError({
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

    return <AuthStatusCard status={meta.code} digest={digest} onRetry={meta.retryable ? handleRetry : undefined} />
}
