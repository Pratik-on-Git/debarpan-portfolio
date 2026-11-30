import Emphasis from "@/components/Application/Website/portfolio/Emphasis"
import RevealLines from "@/components/Application/Website/portfolio/RevealLines"
import { PAGE_FRAME } from "@/components/Application/Website/portfolio/Section"
import { DESIGNER_CONTENT } from "@/lib/content/designer"
import { revealDelay } from "@/lib/motion"
import DeviceFrame from "./DeviceFrame"
import ProfileScreen from "./ProfileScreen"

const { hero } = DESIGNER_CONTENT

// Section 1 ("Overview"): the two-tone headline and the profile app on an
// open foldable, in a black card 75px under the local nav, with the
// design's two glows — teal from the top right (running down the right
// edge), indigo from the bottom left — and a #060606 band behind the
// headline (455px of the 1179px card).
//
// The card is a size container: the device and its type scale with the card
// (cqw) instead of jumping between breakpoints. Glows are gradients rather
// than the design's 280–330px blur filters, which are expensive to paint;
// their colours were matched against the Figma export point by point.
//
// Intro on first paint (CSS only, no waiting for JS): the glows fade up, the
// headline lines rise out of their masks one by one, then the device lifts
// into place and a sheen crosses its glass.
export default function DesignerHero() {
    return (
        <section id="overview" aria-labelledby="designer-title" className={`${PAGE_FRAME} pt-6 pb-12 sm:pt-12 sm:pb-16 lg:py-[75px]`}>
            <div className="@container relative isolate overflow-hidden rounded-[28px] border border-pf-line bg-pf-canvas sm:rounded-[50px]">
                <div aria-hidden data-intro="fade" className="absolute inset-0 -z-10">
                    <div className="pf-glow-indigo absolute inset-0" />
                    {/* Headline band */}
                    <div className="absolute inset-x-0 top-0 h-[clamp(240px,38.6cqw,456px)] bg-pf-stage" />
                    <div className="pf-glow-teal absolute inset-0" />
                </div>

                <div className="px-4 pt-12 pb-4 sm:px-[8.47cqw] sm:pt-[7.54cqw] sm:pb-[8.4cqw]">
                    <RevealLines
                        as="h1"
                        mode="intro"
                        id="designer-title"
                        lines={hero.title.map((line) => (
                            <Emphasis key={line} text={line} />
                        ))}
                        style={revealDelay(120)}
                        className="max-w-[11em] text-[clamp(2rem,4.4cqw,3.25rem)] leading-[1.15] font-normal tracking-[-0.03em] text-pf-ink/48"
                    />

                    <div data-intro="lift" style={revealDelay(380)} className="mt-10 sm:mx-auto sm:mt-[8.9cqw] sm:w-[83.9cqw]">
                        <DeviceFrame>
                            <ProfileScreen preload portraitSizes="(min-width: 1280px) 192px, (min-width: 640px) 16vw, 96px" />
                        </DeviceFrame>
                    </div>
                </div>
            </div>
        </section>
    )
}
