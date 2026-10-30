import Image from "next/image"
import LiveClock from "@/components/Application/Website/LiveClock"
import { DESIGNER_CONTENT, type ImageAsset } from "@/lib/content/designer"
import { cn } from "@/lib/utils"

// Modern phone drawn in CSS (dynamic island, thin bezel). Shows a screenshot
// (9:19.5 portrait) when one is provided, otherwise a dark placeholder screen
// carrying the project name — never a broken image.
export default function PhoneMockup({ screen, label, className, sizes }: { screen: ImageAsset | null; label: string; className?: string; sizes: string }) {
    return (
        <div
            className={cn(
                "relative aspect-[9/19.5] rounded-[15%/7%] bg-[#0b0b0b] p-[2.6%]",
                "shadow-[0_0_0_1.5px_#3a3a3a,0_0_0_3px_#9a9a9a,13px_19px_25px_rgba(13,24,59,0.47)]",
                className
            )}
        >
            <div className="relative h-full w-full overflow-hidden rounded-[13%/6%] bg-[#111]">
                {screen ? (
                    <Image src={screen.src} alt={screen.alt} fill sizes={sizes} className="object-cover object-top" />
                ) : (
                    <div className="flex h-full w-full flex-col bg-[linear-gradient(170deg,#1d2230_0%,#0d0f15_55%,#141820_100%)] text-white">
                        <div className="flex items-center justify-between px-[9%] pt-[6.5%] text-[clamp(9px,3.4cqw,15px)] font-semibold">
                            <LiveClock format="status" fallback="9:41" timeZone={DESIGNER_CONTENT.clock.timeZone} className="tabular-nums" />
                        </div>
                        <div className="flex flex-1 items-center justify-center px-[10%] text-center">
                            <span className="text-[clamp(11px,4.2cqw,20px)] font-medium tracking-[-0.03em] text-white/80">{label}</span>
                        </div>
                    </div>
                )}
                {/* Dynamic island */}
                <span aria-hidden className="absolute top-[2.2%] left-1/2 h-[3.6%] w-[30%] -translate-x-1/2 rounded-full bg-black" />
            </div>
        </div>
    )
}
