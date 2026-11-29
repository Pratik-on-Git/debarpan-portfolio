"use client"

import type { ElementType, PointerEvent, ReactNode } from "react"

type SpotlightGroupProps = {
    as?: ElementType
    className?: string
    children: ReactNode
}

// Wraps a group of cards that carry `data-spotlight`: as the pointer moves,
// the card under it gets --mx / --my (pointer position inside the card) and
// CSS draws a faint glow there (see "Cursor spotlight" in globals.css).
// One listener for the whole group; touch and pen are ignored. Renders the
// group's own element, so it can be the grid itself.
export default function SpotlightGroup({ as: Tag = "div", className, children }: SpotlightGroupProps) {
    const onPointerMove = (event: PointerEvent<HTMLElement>) => {
        if (event.pointerType !== "mouse") return
        const card = (event.target as Element).closest<HTMLElement>("[data-spotlight]")
        if (!card) return
        const rect = card.getBoundingClientRect()
        card.style.setProperty("--mx", `${event.clientX - rect.left}px`)
        card.style.setProperty("--my", `${event.clientY - rect.top}px`)
    }

    return (
        <Tag className={className} onPointerMove={onPointerMove}>
            {children}
        </Tag>
    )
}
