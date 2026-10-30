import { Fragment } from "react"
import { DESIGNER_CONTENT } from "@/lib/content/designer"
import DeviceFrame from "./DeviceFrame"
import ExperienceTabs from "./ExperienceTabs"
import Portrait from "./Portrait"
import StatusCluster from "./StatusCluster"

const { hero, profile, experience } = DESIGNER_CONTENT

// Section 1: headline + the profile "app" on an open foldable.
// The card is a size container, so the device and its type scale with the
// card (cqw) instead of jumping between breakpoints.
export default function DesignerHero() {
    return (
        <section aria-labelledby="designer-title" className="mx-auto w-full max-w-[1280px] px-4 sm:px-[50px]">
            <div className="@container relative overflow-hidden rounded-[28px] bg-pf-card sm:rounded-[50px]">
                {/* Darker top band behind the headline (Figma: 564px of the card) */}
                <div aria-hidden className="absolute inset-x-0 top-0 h-[clamp(260px,47.8cqw,564px)] bg-pf-band" />

                <div className="relative px-5 pt-14 pb-5 sm:px-[clamp(24px,8.5cqw,100px)] sm:pt-[clamp(64px,14.8cqw,175px)] sm:pb-[clamp(24px,6.4cqw,75px)]">
                    <h1
                        id="designer-title"
                        className="max-w-[13.5em] text-[clamp(2rem,4.38cqw,3.23rem)] leading-[1.15] font-normal tracking-[-0.05em] text-balance text-black"
                    >
                        {hero.title.map((line, index) => (
                            <Fragment key={line}>
                                {index > 0 && <br className="hidden sm:block" />}
                                {index > 0 && <span className="sm:hidden"> </span>}
                                {line}
                            </Fragment>
                        ))}
                    </h1>

                    <DeviceFrame className="mt-12 sm:mx-auto sm:mt-[clamp(48px,10.5cqw,124px)] sm:max-w-[1030px]">
                        <div className="p-4 sm:p-[clamp(16px,2.6cqw,24px)]">
                            <div className="flex gap-4 sm:gap-[clamp(16px,2.6cqw,24px)]">
                                <Portrait image={profile.portrait} name={profile.name} className="w-[clamp(84px,18.6cqw,192px)]" />

                                <div className="flex min-w-0 flex-1 flex-col pt-1 sm:pt-[clamp(4px,1.4cqw,16px)]">
                                    <div className="flex items-start justify-between gap-3">
                                        <h2 className="text-[clamp(1.9rem,4.37cqw,3.23rem)] leading-none font-normal tracking-[-0.05em] text-black">{profile.name}</h2>
                                        <div className="hidden sm:block">
                                            <StatusCluster time={profile.statusTime} />
                                        </div>
                                    </div>
                                    <p className="mt-3 hidden text-base leading-[1.3] tracking-[-0.015em] text-black sm:mt-[clamp(12px,3cqw,34px)] sm:block">
                                        {profile.bio.map((line, index) => (
                                            <Fragment key={line}>
                                                {index > 0 && <br className="hidden lg:block" />} {line}
                                            </Fragment>
                                        ))}
                                    </p>
                                    <CareerPath steps={profile.path} className="mt-auto hidden pt-6 sm:flex" />
                                </div>
                            </div>

                            {/* Phones: bio and path drop below the portrait row */}
                            <div className="mt-4 sm:hidden">
                                <p className="text-[15px] leading-[1.4] tracking-[-0.015em] text-black">{profile.bio.join(" ")}</p>
                                <CareerPath steps={profile.path} className="mt-4 flex" />
                            </div>

                            <div className="mt-6 sm:mt-[clamp(24px,4.3cqw,50px)]">
                                <ExperienceTabs items={experience} />
                            </div>
                        </div>
                    </DeviceFrame>
                </div>
            </div>
        </section>
    )
}

// "Architect —— Visual Designer —— UI/UX Design Lead": past roles muted,
// the current one solid. Wraps on narrow screens.
function CareerPath({ steps, className }: { steps: string[]; className?: string }) {
    return (
        <ol aria-label="Career path" className={`flex-wrap items-center gap-x-2 gap-y-2 text-[13px] tracking-[-0.015em] sm:gap-x-4 sm:text-base ${className ?? ""}`}>
            {steps.map((step, index) => {
                const current = index === steps.length - 1
                return (
                    <li key={step} className="flex items-center gap-2 sm:gap-4">
                        <span className={current ? "text-black" : "text-black/50"} aria-current={current ? "step" : undefined}>
                            {step}
                        </span>
                        {!current && <span aria-hidden className="h-px w-4 bg-black/30 sm:w-[50px]" />}
                    </li>
                )
            })}
        </ol>
    )
}
