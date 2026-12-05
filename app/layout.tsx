import type { Metadata, Viewport } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import LenisProvider from "@/components/Application/LenisProvider"
import { Toaster } from "@/components/ui/sonner"
import { PRELOAD_SCRIPT } from "@/lib/preloader"
import { SITE } from "@/lib/site"
import { cn } from "@/lib/utils"
import "./globals.css"

// Geist is the typeface for the whole app (portfolio, auth and admin);
// Geist Mono for codes, references and figures. Exposed as CSS variables and
// mapped to Tailwind's font-sans / font-mono in globals.css.
const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"], display: "swap" })
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"], display: "swap" })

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
    // its own canvas in app/(root)/(website)/layout.tsx.
    themeColor: "#ffffff",
}

// Picks the public site's theme before the first paint, so a visitor who
// chose light (or whose system is light) never sees the dark page flash
// first. Deliberately inline and blocking: it is two reads and an attribute
// write, and anything deferred would paint the wrong theme first.
//
// It must stay in step with resolve() in lib/theme.ts, which reads the same
// key the same way.
const THEME_SCRIPT = `(function(){try{var s=localStorage.getItem("dp:theme");var t=s==="light"||s==="dark"?s:(window.matchMedia("(prefers-color-scheme: light)").matches?"light":"dark");document.documentElement.dataset.pfTheme=t}catch(e){}})()`

export default function RootLayout({ children }: LayoutProps<"/">) {
    return (
        // `data-pf-theme` ships as "dark" — the design's own look, and what
        // the page shows when the script can't run — then the script above
        // corrects it, which is why <html> suppresses hydration warnings.
        <html
            lang="en"
            data-pf-theme="dark"
            suppressHydrationWarning
            className={cn("antialiased", geistSans.variable, geistMono.variable)}
        >
            <head>
                <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
                {/* Decides whether the first-visit loader plays, before the
                    first paint — after the theme, which it is drawn in. */}
                <script dangerouslySetInnerHTML={{ __html: PRELOAD_SCRIPT }} />
            </head>
            {/* min-h-svh, not min-h-full: Lenis sets html { height: auto }. */}
            <body className="flex min-h-svh flex-col bg-background font-sans text-foreground">
                {/* Smooth scrolling everywhere (portfolio, auth, admin). */}
                <LenisProvider>{children}</LenisProvider>
                <Toaster position="top-center" richColors closeButton />
            </body>
        </html>
    )
}
