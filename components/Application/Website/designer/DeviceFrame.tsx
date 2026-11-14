import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

// Open foldable (landscape) drawn in CSS instead of the Figma bezel PNG: no
// asset to ship, crisp at any size, and the screen grows with its content
// (a fixed-height bitmap would clip longer experience entries).
//
// Graphite frame: a thin bright rim, a near-black bezel and a black screen.
// Sized against the hero card (@container): 990px wide in the 1180px card =
// 83.9cqw, 20px bezel = 1.69cqw, radii 59/39px (inner = outer − bezel, so
// the curves stay concentric). Phones get fixed, slightly tighter values.
export default function DeviceFrame({ children, className }: { children: ReactNode; className?: string }) {
    return (
        <div
            className={cn(
                "relative rounded-[30px] bg-[linear-gradient(160deg,#151515_0%,#050505_45%,#111_100%)] p-2",
                "sm:rounded-[5cqw] sm:p-[1.69cqw]",
                // Rim: dark seam, bright chamfer, dark outer edge; then a drop shadow.
                "shadow-[0_0_0_1px_#2c2c2c,0_0_0_2.5px_#8d8d8d,0_0_0_3.5px_#3d3d3d,0_40px_80px_-30px_rgba(0,0,0,0.9)]",
                className
            )}
        >
            {/* Hinge marks on the fold line, top and bottom */}
            <span aria-hidden className="absolute top-[-3px] left-1/2 h-[4px] w-[6.5%] -translate-x-1/2 rounded-b-sm bg-[#4a4a4a]" />
            <span aria-hidden className="absolute bottom-[-3px] left-1/2 h-[4px] w-[6.5%] -translate-x-1/2 rounded-t-sm bg-[#4a4a4a]" />
            {/* Volume keys on the top edge, power key on the right */}
            <span aria-hidden className="absolute top-[-5px] right-[13%] hidden h-[3px] w-[6%] rounded-t-sm bg-[#8d8d8d] sm:block" />
            <span aria-hidden className="absolute top-[-5px] right-[20.5%] hidden h-[3px] w-[6%] rounded-t-sm bg-[#8d8d8d] sm:block" />
            <span aria-hidden className="absolute top-[28%] right-[-5px] hidden h-[15%] w-[3px] rounded-r-sm bg-[#8d8d8d] sm:block" />

            <div className="relative overflow-hidden rounded-[22px] bg-black sm:rounded-[3.3cqw]">{children}</div>
        </div>
    )
}
