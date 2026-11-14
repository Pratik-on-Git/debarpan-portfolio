"use client"

import { useSyncExternalStore } from "react"
import { getGridServerSnapshot, getGridSnapshot, subscribeGrid } from "@/lib/gridOverlay"

// The layout grid the header toggle reveals: 4 columns on phones, 12 from
// md, inside the same 1180px frame as the page cards. Purely decorative —
// never intercepts clicks and is hidden from assistive tech.
export default function GridOverlay() {
    const on = useSyncExternalStore(subscribeGrid, getGridSnapshot, getGridServerSnapshot)
    if (!on) return null

    return (
        <div aria-hidden className="pointer-events-none fixed inset-0 z-[60]">
            <div className="mx-auto grid h-full w-full max-w-[1280px] grid-cols-4 gap-3 px-4 md:grid-cols-12 md:gap-5 md:px-[50px]">
                {Array.from({ length: 12 }, (_, index) => (
                    <div key={index} className={index >= 4 ? "hidden h-full bg-[#885bff]/[0.09] md:block" : "h-full bg-[#885bff]/[0.09]"} />
                ))}
            </div>
        </div>
    )
}
