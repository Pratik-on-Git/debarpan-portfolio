import type { Metadata } from "next"
import Footer from "@/components/Application/Website/Footer"
import Header from "@/components/Application/Website/Header"
import NotFoundContent from "@/components/Application/Website/portfolio/NotFoundContent"

export const metadata: Metadata = {
    title: "Page not found",
    robots: { index: false, follow: true },
}

// Unmatched URLs anywhere outside /admin land here (the admin portal has its
// own 404 that keeps the sidebar), so it carries the portfolio chrome.
export default function NotFound() {
    return (
        <div className="flex flex-1 flex-col bg-pf-canvas">
            <Header />
            <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
                <NotFoundContent />
            </main>
            <Footer />
        </div>
    )
}
