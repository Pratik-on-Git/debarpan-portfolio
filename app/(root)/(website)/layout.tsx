import type { Viewport } from "next"
import { Suspense } from "react"
import FocusController from "@/components/Application/Website/FocusController"
import Footer from "@/components/Application/Website/Footer"
import Header from "@/components/Application/Website/Header"
import RevealController from "@/components/Application/Website/RevealController"
import RouteHistoryTracker from "@/components/Application/Website/RouteHistoryTracker"

export const viewport: Viewport = {
    // The public site has both themes, so the browser chrome follows the
    // visitor's system preference on first paint; lib/theme.ts rewrites this
    // meta tag when they pick a theme with the header toggle.
    themeColor: [
        { media: "(prefers-color-scheme: light)", color: "#ffffff" },
        { media: "(prefers-color-scheme: dark)", color: "#000000" },
    ],
    colorScheme: "light dark",
}

// Public portfolio chrome. Static: nothing here reads request data, so every
// portfolio page prerenders.
//
// `data-site` marks the subtree the light/dark switch owns: globals.css
// scopes both the portfolio palette and shadcn's `dark:` variant (contact
// form inputs, skeletons) to `[data-pf-theme] [data-site="portfolio"]`, and
// paints <html> with the same canvas so overscroll and native scrollbars
// match. Admin and sign-in sit outside it and stay light.
export default function WebsiteLayout({ children }: LayoutProps<"/">) {
    return (
        <div data-site="portfolio" className="flex flex-1 flex-col bg-pf-canvas text-pf-ink">
            <Header />
            <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
                {children}
            </main>
            <Footer />
            {/* Scroll reveals (data-reveal) for every public page. */}
            <RevealController />
            {/* Scroll-linked rack focus (data-focus), GSAP ScrollTrigger. */}
            <FocusController />
            {/* Records each visit so a case study's back control can return to
                wherever the visitor came from. usePathname → Suspense. */}
            <Suspense fallback={null}>
                <RouteHistoryTracker />
            </Suspense>
        </div>
    )
}
