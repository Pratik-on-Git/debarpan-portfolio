import Image from "next/image"
import LiveClock from "@/components/Application/Website/LiveClock"
import { DESIGNER_CONTENT, type ImageAsset } from "@/lib/content/designer"
import { cn } from "@/lib/utils"

type PhoneMockupProps = {
    screen: ImageAsset | null
    // App name, shown as the handle on the drawn screen.
    label: string
    sizes: string
    // "front" starts with the status bar and profile header; "back" starts
    // mid-feed (the design crops the back phone with the card's top edge).
    variant?: "front" | "back"
    className?: string
}

// Modern phone drawn in CSS (titanium rim, dynamic island). Shows a
// screenshot (9:19.5 portrait) when one is provided; otherwise a drawn dark
// social feed in the spirit of the design's screens — never a broken image.
// The phone is its own size container, so the drawn screen scales with it.
export default function PhoneMockup({ screen, label, sizes, variant = "front", className }: PhoneMockupProps) {
    return (
        <div
            className={cn(
                "@container/phone relative aspect-[9/19.5] rounded-[15%/7%] bg-[#141414] p-[2.4%]",
                "shadow-[0_0_0_1.5px_#2c2c2c,0_0_0_3.5px_#b4b4b8,0_0_0_4.5px_#5d5d60,13px_19px_25px_rgba(13,24,59,0.47)]",
                className
            )}
        >
            <div className="relative h-full w-full overflow-hidden rounded-[13%/6%] bg-[#0c0d10]">
                {screen ? <Image src={screen.src} alt={screen.alt} fill draggable={false} sizes={sizes} className="object-cover object-top" /> : <DrawnFeed label={label} variant={variant} />}
                {/* Dynamic island */}
                <span aria-hidden className="absolute top-[2.2%] left-1/2 h-[3.4%] w-[30%] -translate-x-1/2 rounded-full bg-black" />
            </div>
        </div>
    )
}

const IMAGES = {
    // Golden-hour lattice (the back phone's hero photo).
    city: "bg-[repeating-linear-gradient(58deg,rgba(20,14,10,0.55)_0_1.5px,transparent_1.5px_7px),repeating-linear-gradient(-58deg,rgba(20,14,10,0.55)_0_1.5px,transparent_1.5px_7px),linear-gradient(180deg,#2b2f3a_0%,#8a5a2c_35%,#d9a35a_60%,#3a2b22_100%)]",
    // Hills under a summer sky.
    hills: "bg-[radial-gradient(40%_30%_at_70%_20%,rgba(255,255,255,0.85),transparent_70%),linear-gradient(180deg,#7fb0e6_0%,#c9def3_34%,#86b35c_52%,#4d7a33_75%,#2d4a1f_100%)]",
    // Flowers and a lime cap on cream.
    bloom: "bg-[radial-gradient(28%_22%_at_50%_30%,#c6d454,#8fa133_70%,transparent_72%),radial-gradient(12%_10%_at_30%_70%,#f2a65a,transparent_70%),radial-gradient(12%_10%_at_68%_74%,#e85d75,transparent_70%),radial-gradient(14%_12%_at_50%_82%,#f5f0e6,transparent_70%),linear-gradient(180deg,#efe2c8,#d9c7a3)]",
}

// Purely decorative stand-in for a real screenshot (aria-hidden): sized in
// container units of the phone (cqw), so it reads at any phone size.
function DrawnFeed({ label, variant }: { label: string; variant: "front" | "back" }) {
    const handle = `@${label.toLowerCase().replace(/[^a-z0-9]+/g, "_")}`

    return (
        <div aria-hidden className="flex h-full flex-col bg-[linear-gradient(180deg,#0f1116_0%,#0b0c10_100%)] text-white">
            {variant === "front" ? (
                <>
                    <StatusBar />
                    <div className="flex items-center justify-between px-[5.5cqw] pt-[6cqw]">
                        <span className="flex items-center gap-[2cqw] text-[6.6cqw] font-medium tracking-[-0.02em]">
                            {handle}
                            <span className="inline-block size-[4.2cqw] rounded-[1cqw] bg-white" />
                        </span>
                        <span className="flex items-center gap-[3cqw] text-white/60">
                            <span className="size-[4.6cqw] rounded-full border-[0.7cqw] border-current" />
                            <span className="flex w-[4.6cqw] flex-col gap-[0.9cqw]">
                                <span className="h-[0.6cqw] rounded-full bg-current" />
                                <span className="h-[0.6cqw] rounded-full bg-current" />
                                <span className="h-[0.6cqw] rounded-full bg-current" />
                            </span>
                        </span>
                    </div>
                    <Post name="palma_aaa" image="hills" tags />
                    <Post name="cruk.head" image="bloom" tags />
                </>
            ) : (
                <>
                    <div className={cn("mx-[3cqw] mt-[66cqw] h-[58cqw] rounded-[4cqw]", IMAGES.city)} />
                    <div className="mt-[3cqw] flex justify-center gap-[1.4cqw]">
                        {[0, 1, 2, 3].map((dot) => (
                            <span key={dot} className={cn("size-[1.5cqw] rounded-full", dot === 0 ? "bg-white" : "bg-white/40")} />
                        ))}
                    </div>
                    <div className="px-[5cqw] pt-[4cqw] text-[3.1cqw] leading-[1.45] text-white/80">
                        <span className="text-white/50">Liked by </span>robus_ttt<span className="text-white/50"> and 204K others</span>
                        <p className="mt-[2cqw] text-[3.5cqw]">Paris is a city that lingers in the memory long after you leave — the golden light along the…</p>
                    </div>
                    <Reactions />
                    <div className="mt-[5cqw] flex items-center gap-[2.5cqw] px-[5cqw]">
                        <span className="size-[8cqw] rounded-full bg-[radial-gradient(circle_at_35%_35%,#bbb,#444)]" />
                        <span className="text-[3.4cqw] font-medium">robus_ttt</span>
                    </div>
                    <div className="mx-[5cqw] mt-[3cqw] h-[30cqw] rounded-[4cqw] bg-[linear-gradient(135deg,#f2f2f2,#cfcfcf)]" />
                </>
            )}
        </div>
    )
}

function StatusBar() {
    return (
        <div className="flex items-center justify-between px-[8cqw] pt-[5.2cqw] text-[3.9cqw] font-semibold">
            <LiveClock format="status" fallback="9:41" timeZone={DESIGNER_CONTENT.clock.timeZone} className="tabular-nums" />
            <span className="flex items-end gap-[1.4cqw]">
                <span className="flex items-end gap-[0.5cqw]">
                    {[1, 1.6, 2.2, 2.8].map((height) => (
                        <span key={height} className="w-[0.8cqw] rounded-[0.3cqw] bg-white" style={{ height: `${height}cqw` }} />
                    ))}
                </span>
                <svg viewBox="0 0 16 12" className="w-[4cqw] fill-white">
                    <path d="M8 2.2c2.3 0 4.4.9 6 2.4l1.3-1.3C13.4 1.4 10.8.3 8 .3S2.6 1.4.7 3.3L2 4.6c1.6-1.5 3.7-2.4 6-2.4zm0 3.6c1.3 0 2.5.5 3.4 1.3l1.3-1.3C11.5 4.7 9.8 4 8 4s-3.5.7-4.7 1.8l1.3 1.3c.9-.8 2.1-1.3 3.4-1.3zM8 9.4l1.9-1.9C9.4 7.1 8.7 6.9 8 6.9s-1.4.2-1.9.6L8 9.4z" />
                </svg>
                <span className="relative h-[2.8cqw] w-[6cqw] rounded-[0.8cqw] border-[0.35cqw] border-white/50 p-[0.35cqw]">
                    <span className="block h-full w-[78%] rounded-[0.4cqw] bg-white" />
                </span>
            </span>
        </div>
    )
}

function Post({ name, image, tags }: { name: string; image: keyof typeof IMAGES; tags?: boolean }) {
    return (
        <div className="mt-[6cqw] flex gap-[3cqw] px-[5.5cqw]">
            <span className="size-[9cqw] shrink-0 rounded-[2.4cqw] bg-[radial-gradient(circle_at_40%_35%,#f6c9a8,#c27c5a_60%,#6b3b2a)]" />
            <div className="min-w-0 flex-1">
                <p className="text-[3.6cqw] font-semibold">
                    {name} <span className="font-normal text-white/45">· 9h</span>
                </p>
                <p className="mt-[1.6cqw] text-[3.3cqw] leading-[1.35] text-white/85">Chasing the horizon like gravity forgot my name.</p>
                {tags && <p className="mt-[1.6cqw] text-[3cqw] text-[#e2a93b]">#digitalart #artistsociety</p>}
                <div className={cn("mt-[2.8cqw] h-[44cqw] rounded-[3cqw]", IMAGES[image])} />
                <Reactions compact />
            </div>
        </div>
    )
}

function Reactions({ compact = false }: { compact?: boolean }) {
    return (
        <div className={cn("flex gap-[1.6cqw]", compact ? "mt-[2.4cqw]" : "mt-[4cqw] px-[5cqw]")}>
            {[
                ["#f5b82e", "16"],
                ["#8a8f99", "3,675"],
                ["#8a8f99", "204"],
            ].map(([color, count]) => (
                <span key={count} className="flex items-center gap-[1.2cqw] rounded-full bg-white/[0.08] px-[2.2cqw] py-[1.2cqw] text-[2.8cqw] font-medium">
                    <span className="size-[2.8cqw] rounded-full" style={{ backgroundColor: color }} />
                    {count}
                </span>
            ))}
        </div>
    )
}
