import type { Metadata, Viewport } from "next"
import NotFoundContent from "@/components/Application/Website/portfolio/NotFoundContent"
import PortfolioShell from "@/components/Application/Website/portfolio/PortfolioShell"

export const metadata: Metadata = {
    title: "404 — Page not found",
    robots: { index: false, follow: true },
}

export const viewport: Viewport = {
    themeColor: [
        { media: "(prefers-color-scheme: light)", color: "#ffffff" },
        { media: "(prefers-color-scheme: dark)", color: "#000000" },
    ],
    colorScheme: "light dark",
}

// Unmatched URLs anywhere outside /admin, /auth, and /(website) land here,
// carrying the portfolio chrome and light/dark theme.
export default function NotFound() {
    return (
        <PortfolioShell>
            <NotFoundContent />
        </PortfolioShell>
    )
}
