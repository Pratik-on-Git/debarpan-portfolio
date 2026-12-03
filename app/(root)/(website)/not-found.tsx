import NotFoundContent from "@/components/Application/Website/portfolio/NotFoundContent"

// WebsiteLayout already provides Header, Footer, and data-site="portfolio",
// so segment-level notFound() calls must not wrap another PortfolioShell.
export default function WebsiteNotFound() {
    return <NotFoundContent />
}
