import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

// Open foldable (landscape) drawn in CSS instead of the Figma bezel PNG: no
// asset to ship, crisp at any size, and the screen grows with its content
// (a fixed-height bitmap would clip longer experience entries).
//
// Three nested layers, as on the design's titanium frame, from the outside in:
//   1. a brushed-silver chamfer (2.5px) — a diagonal metal gradient, so the
//      corners catch light the way the render's do;
//   2. a graphite band (10px);
//   3. a black bezel (7.5px) around the screen.
// Sized against the hero card (@container): 990px wide in the 1180px card =
// 83.9cqw; radii 59 → 56.5 → 46.5 → 39px (each inner radius = outer − the
// layer's thickness, so every curve stays concentric). Phones get fixed,
// slightly thinner values.
//
// A soft sheen crosses the glass once, just after the device settles in
// (page-load intro; skipped with reduced motion).
export default function DeviceFrame({ children, className }: { children: ReactNode; className?: string }) {
    return (
        <div
            className={cn(
                "relative rounded-[30px] p-[1.5px] sm:rounded-[5cqw] sm:p-[0.21cqw]",
                "bg-[linear-gradient(155deg,#f2f2f4_0%,#9a9a9f_14%,#4c4c50_32%,#8c8c91_50%,#3f3f43_68%,#a4a4a9_86%,#e4e4e7_100%)]",
                "shadow-[0_0_0_1px_rgba(0,0,0,0.85),0_40px_80px_-30px_rgba(0,0,0,0.9)]",
                className
            )}
        >
            {/* Hinge marks on the fold line, top and bottom */}
            <span aria-hidden className="absolute top-[-2px] left-1/2 h-[3px] w-[6.5%] -translate-x-1/2 rounded-b-sm bg-[#5a5a5e]" />
            <span aria-hidden className="absolute bottom-[-2px] left-1/2 h-[3px] w-[6.5%] -translate-x-1/2 rounded-t-sm bg-[#5a5a5e]" />
            {/* Volume keys on the top edge, power key on the right */}
            <span aria-hidden className="absolute top-[-4px] right-[13%] hidden h-[3px] w-[6%] rounded-t-sm bg-[linear-gradient(180deg,#e4e4e7,#8e8e93)] sm:block" />
            <span aria-hidden className="absolute top-[-4px] right-[20.5%] hidden h-[3px] w-[6%] rounded-t-sm bg-[linear-gradient(180deg,#e4e4e7,#8e8e93)] sm:block" />
            <span aria-hidden className="absolute top-[28%] right-[-4px] hidden h-[15%] w-[3px] rounded-r-sm bg-[linear-gradient(90deg,#8e8e93,#e4e4e7)] sm:block" />

            <div className="rounded-[28.5px] bg-[linear-gradient(180deg,#2a2a2e_0%,#151517_45%,#202023_100%)] p-1 sm:rounded-[4.79cqw] sm:p-[0.85cqw]">
                <div className="rounded-[24.5px] bg-black p-[2.5px] sm:rounded-[3.94cqw] sm:p-[0.64cqw]">
                    <div className="relative overflow-hidden rounded-[22px] bg-black sm:rounded-[3.3cqw]">
                        {children}
                        <span
                            aria-hidden
                            className="pf-sheen pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-[linear-gradient(100deg,transparent_20%,rgba(255,255,255,0.07)_50%,transparent_80%)]"
                        />
                    </div>
                </div>
            </div>
        </div>
    )
}
