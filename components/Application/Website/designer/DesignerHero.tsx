import Emphasis from "@/components/Application/Website/portfolio/Emphasis"
import RevealLines from "@/components/Application/Website/portfolio/RevealLines"
import { PAGE_FRAME } from "@/components/Application/Website/portfolio/Section"
import { DESIGNER_CONTENT } from "@/lib/content/designer"
import { focusStep, revealDelay } from "@/lib/motion"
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
// Intro on first paint (CSS only, no waiting for JS): the glows fade up,
// then the whole composition racks into focus — it starts oversized and
// completely out of focus, as the reference motion does, and resolves into
// the frame while the headline rises out of its masks. Everything inside
// stays volatile a beat longer: headline, device, then each block of the
// profile app clears in turn (`.pf-focus-step`, 90ms apart), so the type
// sharpens last and a sheen crosses the glass as it lands. The card clips,
// so nothing the intro scales up can widen the page.
export default function DesignerHero() {
    return (
        <section id="overview" aria-labelledby="designer-title" className={`${PAGE_FRAME} pt-6 pb-12 sm:pt-12 sm:pb-16 lg:py-[75px]`}>
            <div className="pf-smooth @container relative isolate overflow-hidden rounded-[28px] border border-pf-line bg-pf-canvas sm:rounded-[50px]">
                <div aria-hidden data-intro="fade" className="absolute inset-0 -z-10">
                    <div className="pf-glow-indigo absolute inset-0" />
                    {/* Headline band. In dark mode (#060606 on #000) its edge is
                        imperceptible, as in the design; on the light page the
                        grey band on white, tinted by the teal glow, read as a
                        hard blue line across the card, so there it dissolves
                        into the canvas instead of stopping. */}
                    <div className="absolute inset-x-0 top-0 h-[clamp(240px,38.6cqw,456px)] bg-pf-stage pf-light:[mask-image:linear-gradient(to_bottom,#000_45%,transparent)]" />
                    <div className="pf-glow-teal absolute inset-0" />
                </div>

                <div data-intro="focus" className="px-4 pt-12 pb-4 sm:px-[8.47cqw] sm:pt-[7.54cqw] sm:pb-[8.4cqw]">
                    <RevealLines
                        as="h1"
                        mode="intro"
                        id="designer-title"
                        lines={hero.title.map((line) => (
                            <Emphasis key={line} text={line} />
                        ))}
                        style={{ ...revealDelay(120), ...focusStep(1) }}
                        className="pf-focus-step max-w-[11em] text-[clamp(2rem,4.4cqw,3.25rem)] leading-[1.15] font-normal tracking-[-0.03em] text-pf-ink/48"
                    />

                    <div style={focusStep(2)} className="pf-focus-step mt-10 sm:mx-auto sm:mt-[8.9cqw] sm:w-[83.9cqw]">
                        <DeviceFrame>
                            <ProfileScreen preload portraitSizes="(min-width: 1280px) 192px, (min-width: 640px) 16vw, 96px" />
                        </DeviceFrame>
                    </div>
                </div>
            </div>
        </section>
    )
}
