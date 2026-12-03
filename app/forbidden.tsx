import type { Metadata, Viewport } from "next"
import PortfolioShell from "@/components/Application/Website/portfolio/PortfolioShell"
import StatusView from "@/components/Application/Website/portfolio/StatusView"

export const metadata: Metadata = {
    title: "403 — Access denied",
    robots: { index: false, follow: false },
}

export const viewport: Viewport = {
    themeColor: [
        { media: "(prefers-color-scheme: light)", color: "#ffffff" },
        { media: "(prefers-color-scheme: dark)", color: "#000000" },
    ],
    colorScheme: "light dark",
}

export default function Forbidden() {
    return (
        <PortfolioShell>
            <StatusView status={403} />
        </PortfolioShell>
    )
}
