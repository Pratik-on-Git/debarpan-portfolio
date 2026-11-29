import { cn } from "@/lib/utils"

type SectionHeaderProps = {
    eyebrow?: string
    // One string, or one entry per line.
    title: string | string[]
    description?: string
    id?: string
    className?: string
}

// The heading pattern the design repeats ("Craft / Take a closer look.",
// "Under the surface / Every layer, on purpose.", "Experience / Built on
// structure."):
//   Eyebrow           — 20px, lilac
//   Title             — 64px Medium, tight
//   Optional lead     — 24px, muted, up to 760px wide
export const DISPLAY_TITLE = "text-[clamp(2.375rem,5vw,4rem)] leading-[1.04] font-medium tracking-[-0.03em] text-pf-ink"
export const SECTION_LEAD = "text-[clamp(1.125rem,1.9vw,1.5rem)] leading-[1.25] tracking-[-0.015em] text-pf-muted"
// Home design headings: 20px lilac eyebrow over a 52px Regular title.
export const EYEBROW = "text-lg leading-[1.45] font-medium tracking-[-0.015em] text-pf-lilac sm:text-xl"
// Large two-tone paragraphs (case study overview / reflection): 32px,
// muted, with **emphasis** in white.
export const BODY_XL = "text-[clamp(1.375rem,2.5vw,2rem)] leading-[1.28] tracking-[-0.02em] text-pf-subtle"
export const SECTION_TITLE = "text-[clamp(2.25rem,4.06vw,3.25rem)] leading-[1.08] font-normal tracking-[-0.03em] text-pf-ink"

const SectionHeader = ({ eyebrow, title, description, id, className }: SectionHeaderProps) => (
    <div className={cn("flex max-w-[760px] flex-col gap-4 sm:gap-6", className)}>
        {eyebrow && <p className={EYEBROW}>{eyebrow}</p>}
        <h2 id={id} className={cn(DISPLAY_TITLE, "text-balance")}>
            {Array.isArray(title)
                ? title.map((line) => (
                      <span key={line} className="block">
                          {line}
                      </span>
                  ))
                : title}
        </h2>
        {description && <p className={cn(SECTION_LEAD, "text-pretty")}>{description}</p>}
    </div>
)

export default SectionHeader
