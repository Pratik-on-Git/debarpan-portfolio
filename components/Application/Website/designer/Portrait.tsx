import Image from "next/image"
import type { ImageAsset } from "@/lib/content/designer"
import { cn } from "@/lib/utils"

// Portrait tile (191.83×206.36 in the design). The image fills the tile; the
// tile colour shows through any transparent corners. Without an image it
// shows a monogram on the same tile, so the layout never shifts.
export default function Portrait({ image, name, className }: { image: ImageAsset | null; name: string; className?: string }) {
    const initials = name
        .split(/\s+/)
        .map((part) => part[0])
        .filter(Boolean)
        .slice(0, 2)
        .join("")
        .toUpperCase()

    return (
        <div className={cn("relative aspect-[192/206] shrink-0 overflow-hidden rounded-[clamp(14px,2.1cqw,24px)] bg-pf-photo", className)}>
            {image ? (
                <Image src={image.src} alt={image.alt} fill sizes="(min-width: 1024px) 192px, 120px" className="object-cover" preload />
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
