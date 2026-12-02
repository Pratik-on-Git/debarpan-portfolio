import { Fragment } from "react"
import { DESIGNER_CONTENT } from "@/lib/content/designer"
import { focusStep } from "@/lib/motion"
import { cn } from "@/lib/utils"
import ExperienceTabs from "./ExperienceTabs"
import Portrait from "./Portrait"

const { profile, experience } = DESIGNER_CONTENT

type ProfileScreenProps = {
    // "responsive": the screen stacks into a phone layout below 672px wide
    // (hero device, closer-look laptop). "fixed": always the designed layout,
    // however small (the 440px isometric layer in "Every layer, on purpose").
    variant?: "responsive" | "fixed"
    // Decorative copies (closer look, isometric layer) are inert and hidden
    // from assistive tech — the hero is the real, interactive one.
    decorative?: boolean
    preload?: boolean
    portraitSizes: string
    className?: string
}

// The profile "app" the design shows on every device: portrait, name, bio,
// career path and the experience tabs, on a black screen.
//
// One component at three scales: everything is sized in container units of
// the screen itself (design px ÷ 9.5 = cqw on the 950px screen of the
// design), so the same markup renders on the foldable, zoomed on the laptop
// and miniaturised on the isometric layer. Phone-sized screens get a stacked
// layout via `@max-2xl/screen:` (the "screen" container is only named in the
// responsive variant, so the fixed one never switches).
//
// Every block is a `.pf-focus-step`: inside a rack-focus reveal (the hero)
// they clear one after another, so the app is still resolving after the
// device itself is sharp. Elsewhere the class does nothing.
export default function ProfileScreen({ variant = "responsive", decorative = false, preload = false, portraitSizes, className }: ProfileScreenProps) {
    return (
        <div
            inert={decorative || undefined}
            aria-hidden={decorative || undefined}
            className={cn(variant === "responsive" ? "@container/screen" : "@container", "bg-pf-screen text-left", className)}
        >
            <div
                className={cn(
                    "grid grid-cols-[20.19cqw_1fr] grid-rows-[auto_auto_1fr] gap-x-[2.52cqw] px-[2.526cqw] pt-[2.526cqw]",
                    "[grid-template-areas:'photo_name'_'photo_bio'_'photo_path']",
                    "@max-2xl/screen:grid-cols-[96px_1fr] @max-2xl/screen:grid-rows-none @max-2xl/screen:gap-x-3.5 @max-2xl/screen:px-4 @max-2xl/screen:pt-4",
                    "@max-2xl/screen:[grid-template-areas:'photo_name'_'bio_bio'_'path_path']"
                )}
            >
                {/* Concentric with the device screen it sits in (iOS rule: inner
                    radius = outer − inset). The screen's corner is 4.105cqw of the
                    screen and the photo sits 2.526cqw in → 1.579cqw; stacked, the
                    22px screen with a 16px inset → 6px. */}
                <Portrait
                    image={profile.portrait}
                    name={profile.name}
                    sizes={portraitSizes}
                    preload={preload}
                    style={focusStep(3)}
                    className="pf-focus-step aspect-192/206 rounded-[1.579cqw] [grid-area:photo] @max-2xl/screen:rounded-[6px]"
                />

                <h2 style={focusStep(4)} className="pf-focus-step mt-[0.55cqw] text-[5.433cqw] leading-[1.15] font-normal tracking-[-0.05em] text-pf-strong [grid-area:name] @max-2xl/screen:mt-0 @max-2xl/screen:self-center @max-2xl/screen:text-[32px]">
                    {profile.name}
                </h2>

                <p style={focusStep(5)} className="pf-focus-step mt-[1.9cqw] text-[1.682cqw] leading-[1.31] tracking-[-0.015em] text-pf-subtle [grid-area:bio] @max-2xl/screen:mt-4 @max-2xl/screen:text-sm @max-2xl/screen:leading-[1.45]">
                    {profile.bio.map((line, index) => (
                        <Fragment key={line}>
                            {index > 0 && <br className="@max-2xl/screen:hidden" />}
                            {index > 0 && " "}
                            {line}
                        </Fragment>
                    ))}
                </p>

                <CareerPath steps={profile.path} />
            </div>

            <div style={focusStep(7)} className="pf-focus-step mt-[5.33cqw] px-[2.526cqw] @max-2xl/screen:mt-5 @max-2xl/screen:px-3">
                <ExperienceTabs items={experience} />
            </div>
        </div>
    )
}

// "Architect —— Visual Designer —— UI/UX Design Lead": past roles muted,
// the current one bright. Wraps on narrow screens.
function CareerPath({ steps }: { steps: string[] }) {
    return (
        <ol
            aria-label="Career path"
            style={focusStep(6)}
            className="pf-focus-step mt-[3.1cqw] flex flex-wrap items-center gap-[1.684cqw] self-start text-[1.682cqw] leading-[1.31] tracking-[-0.015em] [grid-area:path] @max-2xl/screen:mt-4 @max-2xl/screen:gap-x-2.5 @max-2xl/screen:gap-y-2 @max-2xl/screen:text-[13px]"
        >
            {steps.map((step, index) => {
                const current = index === steps.length - 1
                return (
                    <li key={step} className="flex items-center gap-[1.684cqw] @max-2xl/screen:gap-2.5">
                        <span className={current ? "text-pf-strong" : "text-pf-subtle"} aria-current={current ? "step" : undefined}>
                            {step}
                        </span>
                        {!current && <span aria-hidden className="h-px w-[5.316cqw] bg-[var(--pf-leader)] @max-2xl/screen:w-4" />}
                    </li>
                )
            })}
        </ol>
    )
}
