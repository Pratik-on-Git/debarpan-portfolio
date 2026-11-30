import Image from "next/image"
import type { CSSProperties } from "react"
import type { ImageAsset } from "@/lib/content/designer"
import { cn } from "@/lib/utils"

type PortraitProps = {
    image: ImageAsset | null
    name: string
    sizes: string
    // Only the first portrait on the page (hero) should be preloaded.
    preload?: boolean
    className?: string
    style?: CSSProperties
}

// Portrait tile (#DAD6D5). The image fills the tile; the tile colour shows
// through any transparent corners. Without an image it shows a monogram on
// the same tile, so the layout never shifts. Size and radius come from the
// caller (they differ per use: device screen, laptop, about card).
export default function Portrait({ image, name, sizes, preload = false, className, style }: PortraitProps) {
    const initials = name
        .split(/\s+/)
        .map((part) => part[0])
        .filter(Boolean)
        .slice(0, 2)
        .join("")
        .toUpperCase()

    return (
        <div style={style} className={cn("relative shrink-0 overflow-hidden bg-pf-photo", className)}>
            {image ? (
                <Image src={image.src} alt={image.alt} fill sizes={sizes} className="object-cover" preload={preload} />
            ) : (
                <span
                    aria-hidden
                    className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_30%_25%,#e8e5e3,#cfcac8)] text-[clamp(28px,5cqw,64px)] font-medium tracking-[-0.06em] text-black/25"
                >
                    {initials}
                </span>
            )}
        </div>
    )
}
