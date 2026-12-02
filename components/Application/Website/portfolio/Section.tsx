import type { ComponentProps, ElementType, ReactNode } from "react"
import { cn } from "@/lib/utils"

// The design's frame: 1180px of content in a 1280px frame (50px gutters).
export const PAGE_FRAME = "mx-auto w-full max-w-[1280px] px-4 sm:px-[50px]"

// Rounded dark card used across the site (#121212, hairline #2B2B2B,
// radius 50px — 28px on phones), with the design's 60% corner smoothing.
export const CARD = "pf-smooth rounded-[28px] border border-pf-line bg-pf-card sm:rounded-[50px]"

// The Home design's section band: 75px above and below, so neighbouring
// sections sit 150px apart (96px on phones).
export const SECTION_BAND = "py-12 sm:py-16 lg:py-[75px]"

type SectionProps = {
    as?: ElementType
    className?: string
    containerClassName?: string
    children: ReactNode
} & Omit<ComponentProps<"section">, "className" | "children">

// Portfolio section shell: the design's 160px rhythm between sections
// (scaled down on phones), content held in the 1280px frame.
const Section = ({ as: Tag = "section", className, containerClassName, children, ...props }: SectionProps) => (
    <Tag className={cn("pt-24 sm:pt-32 lg:pt-40", className)} {...props}>
        <div className={cn(PAGE_FRAME, containerClassName)}>{children}</div>
    </Tag>
)

export default Section
