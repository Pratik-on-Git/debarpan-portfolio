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
            <div className="@container relative isolate overflow-hidden rounded-[28px] border border-pf-line bg-black sm:rounded-[50px]">
                <div aria-hidden data-intro="fade" className="absolute inset-0 -z-10">
                    <div className="absolute inset-0 bg-[radial-gradient(62%_52%_at_0%_100%,#24215f_0%,rgba(18,22,72,0.85)_42%,rgba(8,11,38,0.5)_70%,transparent_100%)]" />
                    {/* Headline band */}
                    <div className="absolute inset-x-0 top-0 h-[clamp(240px,38.6cqw,456px)] bg-pf-stage" />
                    <div className="absolute inset-0 bg-[radial-gradient(46%_68%_at_100%_0%,rgba(6,50,76,0.95)_0%,rgba(5,38,57,0.62)_38%,rgba(4,24,36,0.25)_66%,transparent_92%)]" />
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
