"use client"

import { useState } from "react"
import { PlusIcon } from "lucide-react"
import SectionHeader from "@/components/Application/Website/portfolio/SectionHeader"
import { PAGE_FRAME } from "@/components/Application/Website/portfolio/Section"
import { DESIGNER_CONTENT, type Hotspot } from "@/lib/content/designer"
import { cn } from "@/lib/utils"
import ProfileScreen from "./ProfileScreen"

const { closerLook } = DESIGNER_CONTENT

// Stage size in the design; hotspot positions are design px on it.
const STAGE_W = 1180
const STAGE_H = 760
const pctX = (x: number) => `${(x / STAGE_W) * 100}%`
const pctY = (y: number) => `${(y / STAGE_H) * 100}%`
const cqw = (px: number) => `${(px / STAGE_W) * 100}cqw`

// Section 3 ("Craft"): the profile app zoomed in on a MacBook that bleeds
// past both edges of a 1180 × 760 stage, with four "+" hotspots calling out
// the details (imagery, type scale, states, radius).
//
// - The laptop screen is the same ProfileScreen as the hero, rendered at the
//   design's 1500px screen width (127cqw of the stage) — decorative and inert.
// - From lg, each pin toggles its callout (all open by default, as designed);
//   aria-expanded / aria-controls describe the pairing.
// - Below lg the callouts would cover the screen, so the pins hide and the
//   four notes list under the stage instead.
export default function CloserLook() {
    const [open, setOpen] = useState<Record<string, boolean>>(() => Object.fromEntries(closerLook.hotspots.map((spot) => [spot.id, true])))
    const toggle = (id: string) => setOpen((state) => ({ ...state, [id]: !state[id] }))

    return (
        <section aria-labelledby="closer-look-title" className="pt-24 sm:pt-32 lg:pt-40">
            <div className={PAGE_FRAME}>
                <SectionHeader id="closer-look-title" eyebrow={closerLook.eyebrow} title={closerLook.title} description={closerLook.intro} />

                <div className="@container relative isolate mt-10 aspect-1180/760 overflow-hidden rounded-[28px] border border-pf-line bg-pf-stage sm:mt-16 sm:rounded-[50px]">
                    {/* Cobalt glow over the lid (top right) */}
                    <div
                        aria-hidden
                        className="absolute inset-0 -z-10 bg-[radial-gradient(45%_32%_at_72%_0%,rgba(5,145,222,0.75)_0%,rgba(40,66,220,0.45)_45%,transparent_80%)]"
                    />

                    {/* MacBook lid: 1536px wide, starting 88px left of the stage, 90px down */}
                    <div
                        aria-hidden
                        className="absolute rounded-[3.39cqw] border-2 border-[#48484a] bg-[#0a0a0b]"
                        style={{ left: cqw(-88), top: cqw(90), width: cqw(1536), height: cqw(1092) }}
                    />
                    {/* Screen: 1500px wide, 18px inside the lid */}
                    <div className="absolute overflow-hidden rounded-[1.53cqw]" style={{ left: cqw(-70), top: cqw(108), width: cqw(1500) }}>
                        <ProfileScreen decorative portraitSizes="(min-width: 1280px) 304px, 26vw" />
                    </div>
                    {/* Notch */}
                    <div aria-hidden className="absolute rounded-b-[1.36cqw] bg-[#141416]" style={{ left: cqw(580), top: cqw(108), width: cqw(200), height: cqw(30) }} />
                    {/* Fade into the stage at the bottom */}
                    <div aria-hidden className="absolute inset-x-0 bottom-0 h-[26.3%] bg-[linear-gradient(180deg,rgba(6,6,6,0)_0%,rgba(6,6,6,0.9)_100%)]" />

                    <div className="absolute inset-0 hidden lg:block">
                        {closerLook.hotspots.map((spot) => (
                            <HotspotPin key={spot.id} spot={spot} open={Boolean(open[spot.id])} onToggle={() => toggle(spot.id)} />
                        ))}
                    </div>
                </div>

                {/* Phones & tablets: the notes as a list */}
                <dl className="mt-6 grid gap-3 sm:grid-cols-2 lg:hidden">
                    {closerLook.hotspots.map((spot) => (
                        <div key={spot.id} className="rounded-[20px] border border-white/[0.12] bg-[rgba(28,28,30,0.8)] px-5 pt-4 pb-[18px]">
                            <dt className="text-lg leading-[1.45] font-medium tracking-[-0.015em] text-pf-ink">{spot.title}</dt>
                            <dd className="mt-1 text-sm leading-[1.45] text-pf-soft">{spot.text}</dd>
                        </div>
                    ))}
                </dl>
            </div>
        </section>
    )
}

function HotspotPin({ spot, open, onToggle }: { spot: Hotspot; open: boolean; onToggle: () => void }) {
    const calloutId = `hotspot-${spot.id}`
    return (
        <>
            <button
                type="button"
                onClick={onToggle}
                aria-expanded={open}
                aria-controls={calloutId}
                aria-label={`${spot.title}: ${open ? "hide" : "show"} detail`}
                className={cn(
                    "absolute z-20 flex size-[max(32px,3.73cqw)] items-center justify-center rounded-full border border-white/60 bg-white/[0.18] text-pf-ink backdrop-blur-[2px]",
                    "transition-[background-color,transform] duration-300 hover:scale-105 hover:bg-white/30",
                    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pf-lilac",
                    // Closed pins pulse softly, inviting a tap.
                    !open && "after:absolute after:inset-0 after:animate-ping after:rounded-full after:border after:border-white/40 after:[animation-duration:2.4s]"
                )}
                style={{ left: pctX(spot.pin.x), top: pctY(spot.pin.y) }}
            >
                <PlusIcon className="size-[max(14px,1.6cqw)]" strokeWidth={1.75} />
            </button>
            {/* Closed callouts fade out, then go `invisible` (out of the
                accessibility tree, like `hidden`, but still animatable). */}
            <div
                id={calloutId}
                className={cn(
                    "absolute z-10 rounded-[max(14px,1.7cqw)] border border-white/[0.12] bg-[rgba(28,28,30,0.8)] px-[max(14px,1.7cqw)] pt-[max(11px,1.36cqw)] pb-[max(12px,1.53cqw)] backdrop-blur-md",
                    "transition-[opacity,scale,visibility] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
                    open ? "visible scale-100 opacity-100" : "invisible scale-95 opacity-0"
                )}
                style={{ left: pctX(spot.callout.x), top: pctY(spot.callout.y), width: cqw(spot.callout.width) }}
            >
                <p className="text-[max(14px,1.53cqw)] leading-[1.45] font-medium tracking-[-0.015em] text-pf-ink">{spot.title}</p>
                <p className="mt-[0.34cqw] text-[max(11.5px,1.19cqw)] leading-[1.45] text-pf-soft">{spot.text}</p>
            </div>
        </>
    )
}
