import { Fragment } from "react"
import { cn } from "@/lib/utils"

// Two-tone copy from the design: "An architect’s training brings **rigour to
// grids, hierarchy and flow**." — the **wrapped** words render bright, the
// rest inherits the surrounding (muted) colour. Content stays a plain string
// in lib/content, so copy edits never touch markup.
export default function Emphasis({ text, className }: { text: string; className?: string }) {
    return text.split("**").map((part, index) =>
        index % 2 === 1 ? (
            <span key={index} className={cn("text-pf-ink", className)}>
                {part}
            </span>
        ) : (
            <Fragment key={index}>{part}</Fragment>
        )
    )
}

// The same string without its markers (for aria-labels, metadata…).
export const plainText = (text: string) => text.replaceAll("**", "")
