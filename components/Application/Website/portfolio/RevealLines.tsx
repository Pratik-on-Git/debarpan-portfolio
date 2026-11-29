import type { CSSProperties, ElementType, ReactNode } from "react"
import { lineIndex } from "@/lib/motion"

type RevealLinesProps = {
    as?: ElementType
    // One entry per visual line; each rises out of its own mask.
    lines: ReactNode[]
    // "reveal" waits for the element to scroll into view; "intro" plays on
    // first paint (above-the-fold headlines that must not wait for JS).
    mode?: "reveal" | "intro"
    id?: string
    className?: string
    lineClassName?: string
    style?: CSSProperties
}

// A headline whose lines rise out of masks, one after another — the
// portfolio's signature text reveal. The text is ordinary text in the DOM
// (selectable, read once by screen readers); only the wrappers animate.
export default function RevealLines({ as: Tag = "h2", lines, mode = "reveal", id, className, lineClassName, style }: RevealLinesProps) {
    const attribute = mode === "intro" ? { "data-intro": "lines" } : { "data-reveal": "lines" }
    return (
        <Tag id={id} className={className} style={style} {...attribute}>
            {lines.map((line, index) => (
                <span key={index} data-line="">
                    <span className={lineClassName} style={lineIndex(index)}>
                        {line}
                    </span>
                </span>
            ))}
        </Tag>
    )
}
