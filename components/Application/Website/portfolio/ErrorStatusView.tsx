"use client"

import { useEffect } from "react"
import { resolveHttpStatus } from "@/lib/httpStatus"
import StatusView from "./StatusView"

export type ErrorBoundaryProps = {
    error: unknown
    retry?: () => void
    reset?: () => void
    useHardLinks?: boolean
}

// Client error-boundary renderer shared by root, website, and global error
// boundaries. Resolves known HTTP status codes (e.g. from ApiError or Next
// HTTP fallbacks) and falls back to 500 Internal Server Error.
export default function ErrorStatusView({ error, retry, reset, useHardLinks = false }: ErrorBoundaryProps) {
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
        <StatusView
            status={meta.code}
            digest={digest}
            onRetry={meta.retryable ? handleRetry : undefined}
            useHardLinks={useHardLinks}
        />
    )
}
