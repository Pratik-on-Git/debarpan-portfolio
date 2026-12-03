"use client"

import ErrorStatusView, { type ErrorBoundaryProps } from "@/components/Application/Website/portfolio/ErrorStatusView"
import PortfolioShell from "@/components/Application/Website/portfolio/PortfolioShell"

// Root segment error boundary for routes outside (website), (admin), and auth.
// Carries the portfolio Header/Footer and theme so errors match the site.
export default function RootError({ error, retry, reset }: ErrorBoundaryProps) {
    return (
        <PortfolioShell>
            <ErrorStatusView error={error} retry={retry} reset={reset} />
        </PortfolioShell>
    )
}
