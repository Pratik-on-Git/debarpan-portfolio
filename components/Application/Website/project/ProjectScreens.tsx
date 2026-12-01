import Image from "next/image"
import RevealLines from "@/components/Application/Website/portfolio/RevealLines"
import { PAGE_FRAME } from "@/components/Application/Website/portfolio/Section"
import { DISPLAY_TITLE, EYEBROW, SECTION_LEAD } from "@/components/Application/Website/portfolio/SectionHeader"
import SpotlightGroup from "@/components/Application/Website/portfolio/SpotlightGroup"
import type { CaseStudy, Feature } from "@/lib/content/projects"
import { revealDelay } from "@/lib/motion"
import { cn } from "@/lib/utils"
import CountdownWidget from "./CountdownWidget"
import LaptopFrame from "./LaptopFrame"
import ScreenRail from "./ScreenRail"

// Card shell shared by both halves of a feature row: 580 × 560 in the
// 1180px frame, 50px radius (28px on phones), hairline border. `clip`, not
// `hidden`: the countdown widget runs off the card's edge as designed, and a
// hidden-overflow box can still be scrolled sideways by scrollIntoView or
// find-in-page, which would slide the photo out of place.
const HALF = "overflow-clip rounded-[28px] border border-pf-line sm:rounded-[50px] md:aspect-580/560"

// "Key screens" (local nav: Design): the header, then the project's
// showcase and one row per feature — a copy card beside a visual card,
// alternating sides. On phones the copy always comes first.
//
// Two showcases, as the designs have them:
//   • rail (an app — Hibiscus District): the header's lead, the sideways
//     screen rail 64px below it, feature rows 20px apart.
//   • laptop (a website — Flexworx): a green "Live Website" eyebrow and no
//     lead; the laptop with the live site, then the feature rows, every
//     block 50px apart.
export default function ProjectScreens({ screens, projectName }: { screens: CaseStudy["screens"]; projectName: string }) {
    const { showcase } = screens
    const rail = showcase.kind === "rail"

    return (
        <section id="design" aria-labelledby="screens-title" className="pt-12 sm:pt-16 lg:pt-[75px]">
            <div className={PAGE_FRAME}>
                <div className={cn("flex max-w-[760px] flex-col gap-4 sm:gap-6", rail && "pb-8 sm:pb-11")}>
                    <p data-reveal="up" className={cn(EYEBROW, screens.eyebrowTone === "live" && "text-pf-live")}>
                        {screens.eyebrow}
                    </p>
                    <RevealLines id="screens-title" lines={[screens.title]} style={revealDelay(80)} className={DISPLAY_TITLE} />
                    {screens.lead && (
                        <p data-reveal="up" style={revealDelay(220)} className={cn(SECTION_LEAD, "text-pretty")}>
                            {screens.lead}
                        </p>
                    )}
                </div>
            </div>

            {rail ? (
                <div className="mt-5">
                    <ScreenRail items={showcase.items} projectName={projectName} />
                </div>
            ) : (
                <div className={cn(PAGE_FRAME, "mt-8 sm:mt-[50px]")}>
                    <LaptopFrame image={showcase.image} />
                </div>
            )}

            <SpotlightGroup className={cn(PAGE_FRAME, "flex flex-col", rail ? "mt-5 gap-5" : "mt-10 gap-10 sm:mt-[50px] sm:gap-[50px]")}>
                {screens.features.map((feature) => (
                    <FeatureRow key={feature.id} feature={feature} />
                ))}
            </SpotlightGroup>
        </section>
    )
}

// Copy (eyebrow 16px lilac · 44px title · 20px grey paragraphs, 56px
// padding, centred vertically) beside the visual. The visual card lifts in
// and its picture settles from 108% to its frame.
function FeatureRow({ feature }: { feature: Feature }) {
    const copy = (
        <div data-reveal="up" className={cn("flex", feature.side === "left" && "max-md:order-first")}>
            <div data-spotlight="" className={cn(HALF, "flex w-full flex-col justify-center gap-5 bg-pf-card p-8 sm:p-14")}>
                <p className="text-base leading-[1.45] font-medium text-pf-lilac">{feature.eyebrow}</p>
                <h3 className="text-[clamp(2rem,3.5vw,2.75rem)] leading-[1.08] font-medium tracking-[-0.03em] text-pf-ink">{feature.title}</h3>
                {feature.paragraphs.map((paragraph) => (
                    <p key={paragraph} className="max-w-[440px] text-lg leading-[1.45] tracking-[-0.015em] text-pretty text-pf-muted sm:text-xl">
                        {paragraph}
                    </p>
                ))}
            </div>
        </div>
    )

    const { visual } = feature
    const picture = (
        <div data-reveal="lift" style={revealDelay(120)} className={cn(HALF, "@container relative aspect-580/560", visual.kind === "image" && visual.tone === "light" ? "bg-[#fefefe]" : "bg-pf-stage")}>
            <div className="pf-settle absolute inset-0">
                <Image src={visual.image.src} alt={visual.image.alt} fill sizes="(min-width: 1280px) 580px, (min-width: 768px) 46vw, 100vw" className="object-cover" />
            </div>
            {visual.kind === "countdown" && <CountdownWidget days={visual.days} avatar={visual.avatar} label={visual.label} />}
        </div>
    )

    return (
        <article aria-label={feature.title} className="grid gap-5 md:grid-cols-2">
            {feature.side === "right" ? (
                <>
                    {copy}
                    {picture}
                </>
            ) : (
                <>
                    {picture}
                    {copy}
                </>
            )}
        </article>
    )
}
