import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

// Open foldable (landscape) drawn in CSS instead of the Figma bezel PNG: no
// asset to ship, crisp at any size, and the screen grows with its content
// (a fixed-height bitmap would clip longer experience entries).
// Sized with container units against the hero card (@container on parent).
export default function DeviceFrame({ children, className }: { children: ReactNode; className?: string }) {
    return (
        <div
            className={cn(
                "relative rounded-[24px] bg-[linear-gradient(145deg,#3a3a3a,#111_40%,#2a2a2a)] p-[clamp(6px,1.15cqw,14px)]",
                // Phones: slightly tighter corners (24/18px); from sm the radius
                // scales with the card. Inner = outer − bezel, so curves stay concentric.
                "sm:rounded-[clamp(30px,7.4cqw,92px)]",
                "shadow-[0_0_0_1.5px_#c9c9c9,0_0_0_3px_#8f8f8f,0_30px_60px_-30px_rgba(0,0,0,0.45)]",
                className
            )}
        >
            {/* Hinge marks on the fold line, top and bottom */}
            <span aria-hidden className="absolute top-[-3px] left-1/2 h-[5px] w-[7%] -translate-x-1/2 rounded-b-sm bg-[#2b2b2b]" />
            <span aria-hidden className="absolute bottom-[-3px] left-1/2 h-[5px] w-[7%] -translate-x-1/2 rounded-t-sm bg-[#2b2b2b]" />
            {/* Volume keys on the top edge, power key on the right */}
            <span aria-hidden className="absolute top-[-5px] right-[16%] hidden h-[4px] w-[6%] rounded-t-sm bg-[#b9b9b9] sm:block" />
            <span aria-hidden className="absolute top-[-5px] right-[7.5%] hidden h-[4px] w-[6%] rounded-t-sm bg-[#b9b9b9] sm:block" />
            <span aria-hidden className="absolute top-[42%] right-[-5px] hidden h-[10%] w-[4px] rounded-r-sm bg-[#b9b9b9] sm:block" />

            <div className="relative overflow-hidden rounded-[18px] bg-pf-screen sm:rounded-[clamp(24px,6.1cqw,78px)]">{children}</div>
        </div>
    )
}
