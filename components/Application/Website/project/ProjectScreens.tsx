import { LinkIcon } from "lucide-react"
import Image from "next/image"
import Emphasis from "@/components/Application/Website/portfolio/Emphasis"
import RevealLines from "@/components/Application/Website/portfolio/RevealLines"
import { PAGE_FRAME } from "@/components/Application/Website/portfolio/Section"
import { DISPLAY_TITLE, EYEBROW, SECTION_LEAD } from "@/components/Application/Website/portfolio/SectionHeader"
import SpotlightGroup from "@/components/Application/Website/portfolio/SpotlightGroup"
import type { CaseStudy, Feature } from "@/lib/content/projects"
import { revealDelay } from "@/lib/motion"
import { cn } from "@/lib/utils"
import CountdownWidget from "./CountdownWidget"
import FlexworxHome from "./flexworx/FlexworxHome"
import TataTisconHome from "./tata-tiscon/TataTisconHome"
import LaptopFrame from "./LaptopFrame"
import RoomView from "./RoomView"
import AreaView from "./AreaView"
import PostCarousel from "./PostCarousel"
import ProcessCarousel from "./ProcessCarousel"
import ServiceToggle from "./ServiceToggle"
import ShortcutsView from "./ShortcutsView"
import ScreenRail from "./ScreenRail"
import ScreenTabs from "./ScreenTabs"

// Card shell shared by both halves of a feature row: 580 × 560 in the
// 1180px frame, 50px radius (28px on phones), hairline border. `clip`, not
// `hidden`: the countdown widget runs off the card's edge as designed, and a
// hidden-overflow box can still be scrolled sideways by scrollIntoView or
// find-in-page, which would slide the photo out of place.
const HALF = "pf-smooth overflow-clip rounded-[28px] border border-pf-line sm:rounded-[50px] md:aspect-580/560"

// "Key screens" (local nav: Design): the header, then the project's
// showcase and one row per feature — a copy card beside a visual card,
// alternating sides. On phones the copy always comes first.
//
// Two showcases, as the designs have them:
//   • rail (an app — Hibiscus District): the header's lead, the sideways
//     screen rail 64px below it, feature rows 20px apart.
//   • laptop (a website — Flexworx, Tata Tiscon): a green "Live Website"
//     eyebrow, an optional lead that can link to the live site ("{site}"),
//     the laptop with the site, then the feature rows, every block 50px
//     apart.
//   • tabs (a site walked through page by page — Urban Guest): a pill
//     switcher over the selected page's full-length screenshot, in the same
//     cream frame, then the feature rows 20px apart.
//   • posts (a social campaign — Gridline Film Festival): the campaign's
//     feed posts in a row, the current one inside a phone with a pager over
//     the foot of its screen, then the feature rows, every block 50px apart.
export default function ProjectScreens({ screens, projectName }: { screens: CaseStudy["screens"]; projectName: string }) {
    const { showcase } = screens
    const rail = showcase.kind === "rail"
    // The rail is full-bleed and sits tight under the header; the framed
    // showcases (laptop, tabs) keep the page gutters and the design's 50px.
    const framed = !rail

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
                            <Lead text={screens.lead} site={screens.site} />
                        </p>
                    )}
                </div>
            </div>

            {showcase.kind === "rail" && (
                <div className="mt-5">
                    <ScreenRail items={showcase.items} projectName={projectName} />
                </div>
            )}
            {showcase.kind === "laptop" && (
                <div className={cn(PAGE_FRAME, "mt-8 sm:mt-[50px]")}>
                    <LaptopFrame image={showcase.image} site={screens.site}>
                        {showcase.page === "flexworx-home" && <FlexworxHome label={showcase.image.alt} />}
                        {showcase.page === "tata-tiscon-home" && <TataTisconHome label={showcase.image.alt} />}
                    </LaptopFrame>
                </div>
            )}
            {showcase.kind === "posts" && (
                <div data-reveal="lift" className={cn(PAGE_FRAME, "mt-8 sm:mt-[50px]")}>
                    <PostCarousel items={showcase.items} account={showcase.account} start={showcase.start} projectName={projectName} />
                </div>
            )}
            {showcase.kind === "tabs" && (
                <div className={cn(PAGE_FRAME, "mt-8 sm:mt-[50px]")}>
                    <ScreenTabs tabs={showcase.tabs} projectName={projectName} />
                </div>
            )}

            <SpotlightGroup className={cn(PAGE_FRAME, "flex flex-col", framed ? "mt-10 gap-10 sm:mt-[50px] sm:gap-[50px]" : "mt-5 gap-5")}>
                {screens.features.map((feature) => (
                    <FeatureRow key={feature.id} feature={feature} />
                ))}
            </SpotlightGroup>
        </section>
    )
}

// The lead, with "{site}" swapped for a link to the live website: the name
// in bright ink and a chain glyph after it, as in the design ("Visit the
// Tata Tiscon 🔗 website and give it a look."). It opens in a new tab.
// Phrases wrapped in "**" are the design's orange highlights (Hibiscus
// District's "The design that is believable!").
//
// While a project's URL is still missing (`href: ""`) the name is shown
// bright but inert, as elsewhere on the site — never a dead link.
function Lead({ text, site }: { text: string; site: CaseStudy["screens"]["site"] }) {
    const [before, after] = text.split("{site}")
    if (!site || after === undefined) return <Emphasis text={text} tone="orange" />
    if (!site.href)
        return (
            <>
                <Emphasis text={before} tone="orange" />
                <span className="text-pf-ink">{site.name}</span>
                <Emphasis text={after} tone="orange" />
            </>
        )
    return (
        <>
            <Emphasis text={before} tone="orange" />
            <a
                href={site.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-baseline gap-1 rounded-sm text-pf-ink underline-offset-4 transition-colors hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pf-lilac"
            >
                {site.name}
                <LinkIcon aria-hidden className="size-[0.85em] self-center text-pf-muted transition-[color,rotate] duration-300 ease-(--ease-pf) group-hover:-rotate-12 group-hover:text-pf-ink" />
                <span className="sr-only"> (opens in a new tab)</span>
            </a>
            <Emphasis text={after} tone="orange" />
        </>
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
    const light = visual.kind === "beds" || visual.kind === "shortcuts" || visual.kind === "area" || (visual.kind === "image" && visual.tone === "light")
    const picture = (
        <div data-reveal="lift" style={revealDelay(120)} className={cn(HALF, "@container relative aspect-580/560", light ? "bg-[#fefefe]" : "bg-pf-stage")}>
            {visual.kind === "shortcuts" ? (
                <ShortcutsView visual={visual} />
            ) : visual.kind === "services" ? (
                <ServiceToggle visual={visual} />
            ) : visual.kind === "process" ? (
                <ProcessCarousel visual={visual} />
            ) : visual.kind === "beds" ? (
                <RoomView visual={visual} />
            ) : visual.kind === "area" ? (
                <AreaView visual={visual} />
            ) : (
                <div className="pf-settle absolute inset-0">
                    <Image src={visual.image.src} alt={visual.image.alt} fill sizes="(min-width: 1280px) 580px, (min-width: 768px) 46vw, 100vw" className="object-cover" />
                </div>
            )}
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
