"use client"

import { useEffect } from "react"
import { usePathname } from "next/navigation"
import { recordLocation } from "@/lib/navHistory"

// Records every public-page visit into lib/navHistory, so a case study's back
// control knows which page the visitor came from (Works, Home, another study)
// and can return there like the browser's own back button. Mounted once in the
// website layout — it stays put across client navigations, so each new
// pathname pushes the page it left behind as the new "back" target. Renders
// nothing.
//
// usePathname is request data under Cache Components, so the layout wraps this
// in <Suspense> (like LenisProvider's RouteSync).
export default function RouteHistoryTracker() {
    const pathname = usePathname()

    useEffect(() => {
        recordLocation(pathname)
    }, [pathname])

    return null
}
