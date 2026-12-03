import type { ReactNode } from "react"
import Footer from "@/components/Application/Website/Footer"
import Header from "@/components/Application/Website/Header"

// Standalone portfolio frame for root-level boundaries (not-found, error,
// forbidden, unauthorized) that render outside app/(root)/(website)/layout.tsx.
export default function PortfolioShell({ children }: { children: ReactNode }) {
    return (
        <div data-site="portfolio" className="flex flex-1 flex-col bg-pf-canvas text-pf-ink">
            <Header />
            <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
                {children}
            </main>
            <Footer />
        </div>
    )
}
