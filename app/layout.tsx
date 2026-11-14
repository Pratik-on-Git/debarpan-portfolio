import type { Metadata, Viewport } from "next"
import { Funnel_Display, Geist, Geist_Mono } from "next/font/google"
import LenisProvider from "@/components/Application/LenisProvider"
import { Toaster } from "@/components/ui/sonner"
import { SITE } from "@/lib/site"
import { cn } from "@/lib/utils"
import "./globals.css"

// Geist is the typeface for the whole app (portfolio, auth and admin);
// Geist Mono for codes, references and figures; Funnel Display only for the
// design's single accent word. Exposed as CSS variables and
// mapped to Tailwind's font-sans / font-mono in globals.css.
const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"], display: "swap" })
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"], display: "swap" })
// The design's one display accent ("Beautifully." on the Designer page),
// Medium (500) as in the design. Not preloaded: it's below the fold and used
// for a single word.
const funnelDisplay = Funnel_Display({ variable: "--font-funnel-display", subsets: ["latin"], weight: "500", display: "swap", preload: false })

export const metadata: Metadata = {
    metadataBase: new URL(SITE.url),
    title: { default: SITE.title, template: `%s | ${SITE.name}` },
    description: SITE.description,
    applicationName: SITE.name,
    // Canonicals are declared per public page so private routes never
    // inherit one pointing at the home page.
    robots: { index: true, follow: true },
    openGraph: {
        type: "website",
        locale: SITE.locale,
        siteName: SITE.name,
        title: SITE.title,
        description: SITE.description,
        url: SITE.url,
    },
    twitter: { card: "summary_large_image" },
}

export const viewport: Viewport = {
    // Admin portal and sign-in are light; the public site overrides this with
    // its black canvas in app/(root)/(website)/layout.tsx.
    themeColor: "#ffffff",
}

export default function RootLayout({ children }: LayoutProps<"/">) {
    return (
        <html lang="en" className={cn("antialiased", geistSans.variable, geistMono.variable, funnelDisplay.variable)}>
            {/* min-h-svh, not min-h-full: Lenis sets html { height: auto }. */}
            <body className="flex min-h-svh flex-col bg-background font-sans text-foreground">
                {/* Smooth scrolling everywhere (portfolio, auth, admin). */}
                <LenisProvider>{children}</LenisProvider>
                <Toaster position="top-center" richColors closeButton />
            </body>
        </html>
    )
}
