import { Fragment } from "react"
import Emphasis from "@/components/Application/Website/portfolio/Emphasis"
import { PAGE_FRAME } from "@/components/Application/Website/portfolio/Section"
import { DESIGNER_CONTENT } from "@/lib/content/designer"
import DeviceFrame from "./DeviceFrame"
import ProfileScreen from "./ProfileScreen"

const { hero } = DESIGNER_CONTENT

// Section 1 ("Overview"): the two-tone headline and the profile app on an
// open foldable, in a black card with the design's two glows — teal-blue
// from the top right, indigo from the bottom left — and a #060606 band
// behind the headline.
//
// The card is a size container: the device and its type scale with the card
// (cqw) instead of jumping between breakpoints. Glows are gradients rather
// than the design's 280–330px blur filters, which are expensive to paint.
export default function DesignerHero() {
    return (
        <section id="overview" aria-labelledby="designer-title" className={`${PAGE_FRAME} pt-6 sm:pt-16 lg:pt-24`}>
            <div className="@container relative isolate overflow-hidden rounded-[28px] border border-pf-line bg-black sm:rounded-[50px]">
                <div
                    aria-hidden
                    className="absolute inset-0 -z-10 bg-[radial-gradient(75%_55%_at_0%_100%,rgba(64,52,214,0.5)_0%,rgba(40,66,220,0.22)_40%,transparent_72%)]"
                />
                {/* Headline band (455px of the 1179px card) */}
                <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-[clamp(240px,38.6cqw,456px)] bg-pf-stage" />
                <div
                    aria-hidden
                    className="absolute inset-0 -z-10 bg-[radial-gradient(42%_70%_at_92%_0%,rgba(5,120,205,0.42)_0%,rgba(30,70,200,0.16)_45%,transparent_78%)]"
                />

                <div className="px-4 pt-12 pb-4 sm:px-[8.47cqw] sm:pt-[7.54cqw] sm:pb-[8.4cqw]">
                    <h1
                        id="designer-title"
                        className="max-w-[11em] text-[clamp(2rem,4.4cqw,3.25rem)] leading-[1.15] font-normal tracking-[-0.03em] text-balance text-pf-ink/50 sm:text-pretty"
                    >
                        {hero.title.map((line, index) => (
                            <Fragment key={line}>
                                {index > 0 && <br className="hidden sm:block" />}
                                {index > 0 && <span className="sm:hidden"> </span>}
                                <Emphasis text={line} />
                            </Fragment>
                        ))}
                    </h1>

                    <DeviceFrame className="mt-10 sm:mx-auto sm:mt-[8.9cqw] sm:w-[83.9cqw]">
                        <ProfileScreen preload portraitSizes="(min-width: 1280px) 192px, (min-width: 640px) 16vw, 96px" />
                    </DeviceFrame>
                </div>
            </div>
        </section>
    )
}
