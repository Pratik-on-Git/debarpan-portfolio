import type { Viewport } from "next"
import Footer from "@/components/Application/Website/Footer"
import GridOverlay from "@/components/Application/Website/GridOverlay"
import Header from "@/components/Application/Website/Header"
import RevealController from "@/components/Application/Website/RevealController"

// Browser chrome matches the black canvas of the public site.
export const viewport: Viewport = {
    themeColor: "#000000",
    colorScheme: "dark",
}

// Public portfolio chrome on the design's black canvas. Static: nothing here
// reads request data, so every portfolio page prerenders.
//
// `dark` switches the shadcn tokens (inputs, buttons, skeletons on the
// contact form) to their dark values for the whole public site, and
// `data-site` lets globals.css paint <html> black too (overscroll, scrollbars).
export default function WebsiteLayout({ children }: LayoutProps<"/">) {
    return (
        <div data-site="portfolio" className="dark flex flex-1 flex-col bg-pf-canvas text-pf-ink">
            <Header />
            <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
                {children}
            </main>
            <Footer />
            <GridOverlay />
            {/* Scroll reveals (data-reveal) for every public page. */}
            <RevealController />
        </div>
    )
}
