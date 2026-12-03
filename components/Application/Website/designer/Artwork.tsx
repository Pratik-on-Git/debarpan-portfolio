import Image from "next/image"
import type { CSSProperties, ReactNode } from "react"
import type { Art, ArtMotif, ArtTone } from "@/lib/content/designer"
import { cn } from "@/lib/utils"
import ParticleGraphic from "../particles/ParticleGraphic"

// Two-colour palettes of the design's halftone pieces: background ink and
// the dot / shape colour.
const TONES: Record<ArtTone, { bg: string; fg: string; mid: string }> = {
    blue: { bg: "#1d23c2", fg: "#9aa5ff", mid: "#5560f0" },
    amber: { bg: "#8f2d13", fg: "#e6b54d", mid: "#c0702d" },
    teal: { bg: "#0b3a3b", fg: "#3ccbea", mid: "#1f7f8f" },
    violet: { bg: "#5b25c9", fg: "#c995f7", mid: "#8f55e8" },
    pink: { bg: "#1b1520", fg: "#e9a8e2", mid: "#7e5a85" },
}

type ArtworkProps = {
    art: Art
    // Unique per instance on the page: SVG pattern ids are document-global.
    id: string
    sizes: string
    // Halftone cell size in the 200-unit drawing (default 4). Large uses
    // (a full highlight card) pass a finer grain so the dots stay small.
    grain?: number
    className?: string
}

// Halftone artwork from the design (process tiles, project cards). Uses the
// client's image when `art.image` is set; otherwise draws the motif in SVG —
// square-dot halftone bands and solid shapes in the tone's two colours — so
// the composition holds before the real files arrive. With `art.particles` the
// picture comes alive (see particles/ParticleGraphic.tsx), and whichever of the two
// it would have shown stays underneath as the static fallback. Decorative.
export default function Artwork({ art, id, sizes, grain = 4, className }: ArtworkProps) {
    if (art.particles) {
        return (
            <div className={cn("relative overflow-hidden", className)}>
                <ParticleGraphic src={art.particles.src} style={art.particles.style}>
                    <Still art={art} id={id} sizes={sizes} grain={grain} className="size-full" />
                </ParticleGraphic>
            </div>
        )
    }
    return <Still art={art} id={id} sizes={sizes} grain={grain} className={className} />
}

// The artwork as a still picture: the client's image, or the drawn motif.
function Still({ art, id, sizes, grain = 4, className }: ArtworkProps) {
    if (art.image) {
        const hasCrop = art.scale !== undefined || art.offsetX !== undefined || art.offsetY !== undefined
        const scale = art.scale ?? 1
        const pct = `${scale * 100}%`
        const cropStyle: CSSProperties | undefined = hasCrop
            ? {
                  position: "absolute",
                  width: pct,
                  height: pct,
                  left: `${50 + (art.offsetX ?? 0) - scale * 50}%`,
                  top: `${50 + (art.offsetY ?? 0) - scale * 50}%`,
              }
            : undefined
        const imgStyle: CSSProperties | undefined = art.blur !== undefined ? { filter: `blur(${art.blur}px)` } : undefined
        const img = (
            <Image
                src={art.image.src}
                alt=""
                fill
                draggable={false}
                unoptimized={art.unoptimized}
                quality={art.unoptimized ? 100 : 90}
                sizes={sizes}
                style={imgStyle}
                className={cn("object-cover", art.rotate === 180 && "rotate-180")}
            />
        )
        return <div className={cn("relative overflow-hidden", className)}>{cropStyle ? <div style={cropStyle}>{img}</div> : img}</div>
    }

    const tone = TONES[art.tone]
    const dense = `${id}-dense`
    const sparse = `${id}-sparse`

    return (
        <svg aria-hidden viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" className={cn("block", className)}>
            <defs>
                <pattern id={dense} width={grain} height={grain} patternUnits="userSpaceOnUse">
                    <rect width={grain} height={grain} fill={tone.bg} />
                    <rect x={grain * 0.1} y={grain * 0.1} width={grain * 0.65} height={grain * 0.65} fill={tone.fg} />
                </pattern>
                <pattern id={sparse} width={grain} height={grain} patternUnits="userSpaceOnUse">
                    <rect width={grain} height={grain} fill={tone.bg} />
                    <rect x={grain * 0.25} y={grain * 0.25} width={grain * 0.375} height={grain * 0.375} fill={tone.fg} />
                </pattern>
            </defs>
            <rect width="200" height="200" fill={tone.bg} />
            {MOTIFS[art.motif](`url(#${dense})`, `url(#${sparse})`, tone)}
        </svg>
    )
}

type Paint = (dense: string, sparse: string, tone: { bg: string; fg: string; mid: string }) => ReactNode

const MOTIFS: Record<ArtMotif, Paint> = {
    // Concentric rings, a crosshair and a diamond at the centre ("Diagnose").
    rings: (dense, sparse, tone) => (
        <g>
            {[96, 80, 64, 48, 32].map((r, index) => (
                <circle key={r} cx="100" cy="100" r={r} fill={index % 2 ? tone.bg : index === 0 ? sparse : dense} />
            ))}
            <circle cx="100" cy="100" r="20" fill={sparse} />
            <path d="M100 0v200M0 100h200" stroke={tone.fg} strokeWidth="3" opacity="0.85" />
            <path d="M100 86l14 14-14 14-14-14z" fill={tone.fg} />
        </g>
    ),
    // Four arms turning around a solid square ("Design", "Project Two").
    pinwheel: (dense, sparse, tone) => (
        <g>
            {[0, 90, 180, 270].map((angle) => (
                <g key={angle} transform={`rotate(${angle} 100 100)`}>
                    <path d="M112 0h40v70a18 18 0 0 1-18 18h-22z" fill={dense} />
                    <path d="M152 0h48v40h-30a18 18 0 0 0-18 18z" fill={sparse} />
                    <path d="M112 88h88v24h-88z" fill={tone.bg} opacity="0.55" />
                </g>
            ))}
            <rect x="86" y="86" width="28" height="28" fill={tone.fg} />
        </g>
    ),
    // Nested chevrons pointing right ("Deliver").
    chevron: (dense, sparse, tone) => (
        <g fill="none" strokeLinejoin="miter">
            {[-60, -20, 20, 60].map((offset, index) => (
                <path key={offset} d={`M${offset - 40} 10L${offset + 70} 100L${offset - 40} 190`} stroke={index % 2 ? sparse : dense} strokeWidth="26" />
            ))}
            <path d="M110 64l40 36-40 36" stroke={tone.fg} strokeWidth="8" />
            <path d="M150 100h50" stroke={tone.fg} strokeWidth="4" />
        </g>
    ),
    // An infinity loop with two "eyes" ("Sustain", "Project Three").
    loop: (dense, sparse, tone) => (
        <g>
            <path d="M100 100C128 52 192 52 192 100S128 148 100 100 8 52 8 100 72 148 100 100z" fill="none" stroke={sparse} strokeWidth="58" />
            <path d="M100 100C128 52 192 52 192 100S128 148 100 100 8 52 8 100 72 148 100 100z" fill="none" stroke={dense} strokeWidth="26" />
            <path d="M100 100C128 52 192 52 192 100S128 148 100 100 8 52 8 100 72 148 100 100z" fill="none" stroke={tone.bg} strokeWidth="4" />
            <circle cx="52" cy="100" r="18" fill={tone.bg} />
            <circle cx="148" cy="100" r="18" fill={tone.bg} />
            <circle cx="52" cy="100" r="10" fill={tone.fg} />
            <circle cx="148" cy="100" r="10" fill={tone.fg} />
        </g>
    ),
}
