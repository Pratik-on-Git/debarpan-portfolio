"use client"

import ErrorStatusView, { type ErrorBoundaryProps } from "@/components/Application/Website/portfolio/ErrorStatusView"

// Keeps WebsiteLayout's Header, Footer, and theme controllers intact when a
// public portfolio route throws at runtime.
export default function WebsiteError({ error, retry, reset }: ErrorBoundaryProps) {
    return <ErrorStatusView error={error} retry={retry} reset={reset} />
}
