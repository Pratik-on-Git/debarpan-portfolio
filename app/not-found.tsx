import type { Metadata, Viewport } from "next"
import Footer from "@/components/Application/Website/Footer"
import Header from "@/components/Application/Website/Header"
import NotFoundContent from "@/components/Application/Website/portfolio/NotFoundContent"

export const metadata: Metadata = {
    title: "Page not found",
    robots: { index: false, follow: true },
}

export const viewport: Viewport = {
    themeColor: "#000000",
    colorScheme: "dark",
}

// Unmatched URLs anywhere outside /admin land here (the admin portal has its
// own 404 that keeps the sidebar), so it carries the portfolio chrome and the
// same dark canvas as the public site.
export default function NotFound() {
    return (
        <div data-site="portfolio" className="dark flex flex-1 flex-col bg-pf-canvas text-pf-ink">
            <Header />
            <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
                <NotFoundContent />
            </main>
            <Footer />
        </div>
    )
}
