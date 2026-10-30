import type { ComponentProps, ElementType, ReactNode } from "react"
import { cn } from "@/lib/utils"

const TONES = {
    // Sit on the design's #EBEBEB canvas (website layout) instead of white.
    page: "bg-transparent",
    muted: "bg-black/[0.03]",
    inverse: "bg-foreground text-background",
} as const

type SectionProps = {
    as?: ElementType
    tone?: keyof typeof TONES
    className?: string
    containerClassName?: string
    children: ReactNode
} & Omit<ComponentProps<"section">, "className" | "children">

// Portfolio section shell: background tone + shared vertical rhythm, content
// held in the max-width container (EnergyFlow storefront/Section pattern).
const Section = ({ as: Tag = "section", tone = "page", className, containerClassName, children, ...props }: SectionProps) => (
    <Tag className={cn("py-16 sm:py-24", TONES[tone], className)} {...props}>
        <div className={cn("mx-auto w-full max-w-6xl px-5 sm:px-8", containerClassName)}>{children}</div>
    </Tag>
)

export default Section
