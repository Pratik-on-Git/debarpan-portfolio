import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

type SectionHeaderProps = {
    eyebrow?: string
    title: string
    description?: string
    action?: ReactNode
    id?: string
    className?: string
}

// The one heading pattern every portfolio section uses:
//   EYEBROW
//   Title                                   [action]
//   Optional description
const SectionHeader = ({ eyebrow, title, description, action, id, className }: SectionHeaderProps) => (
    <div className={cn("mb-10 flex flex-col gap-4 sm:mb-14 md:flex-row md:items-end md:justify-between", className)}>
        <div className="max-w-2xl">
            {eyebrow && <p className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">{eyebrow}</p>}
            <h2 id={id} className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                {title}
            </h2>
            {description && <p className="mt-4 text-base text-pretty text-muted-foreground sm:text-lg">{description}</p>}
        </div>
        {action && <div className="shrink-0">{action}</div>}
    </div>
)

export default SectionHeader
