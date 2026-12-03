"use client"

import { useLayoutEffect } from "react"
import { Geist, Geist_Mono } from "next/font/google"
import ErrorStatusView, { type ErrorBoundaryProps } from "@/components/Application/Website/portfolio/ErrorStatusView"
import { THEME_KEY } from "@/lib/theme"
import { cn } from "@/lib/utils"
import "./globals.css"

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"], display: "swap" })
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"], display: "swap" })

// Last-resort boundary when app/layout.tsx itself throws. Owns <html>/<body>,
// restores the visitor's theme choice, and uses hard anchors for navigation.
export default function GlobalError({ error, retry, reset }: ErrorBoundaryProps) {
    useLayoutEffect(() => {
        try {
            const stored = localStorage.getItem(THEME_KEY)
            const theme = stored === "light" || stored === "dark" ? stored : window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark"
            document.documentElement.dataset.pfTheme = theme
        } catch {
            // Keep default dark theme if storage/matchMedia are blocked.
        }
    }, [])

    return (
        <html lang="en" data-pf-theme="dark" suppressHydrationWarning className={cn("antialiased", geistSans.variable, geistMono.variable)}>
            <head>
                <title>500 — Something went wrong | Debarpan Dey</title>
            </head>
            <body className="flex min-h-svh flex-col bg-pf-canvas font-sans text-pf-ink">
                <div data-site="portfolio" className="flex flex-1 flex-col bg-pf-canvas text-pf-ink">
                    <main id="main-content" tabIndex={-1} className="flex flex-1 items-center outline-none">
                        <ErrorStatusView error={error} retry={retry} reset={reset} useHardLinks />
                    </main>
                </div>
            </body>
        </html>
    )
}
