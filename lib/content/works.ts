import type { ImageAsset } from "./designer"

// Works page content (Figma "WORK" frame). The project rows themselves come
// from lib/content/projects.ts (`category` + `blurb`), so a new study shows up
// here without touching this file.
//
// Images: /public/img/works/ — 2× crops of the visible part of each photo in
// the design export. TODO(content): the original files.

const img = (file: string, width: number, height: number): ImageAsset => ({
    src: `/img/works/${file}`,
    // The collage is mood, not information: the headline carries the card.
    alt: "",
    width,
    height,
})

// One photo tile of the hero collage. `x`/`y`/`w`/`h` are the tile's visible
// box on the design's 1180 × 670 card (the design lets the outer tiles run
// past the card's edges; only what shows is kept). `round` lists the corners
// that are the tile's own — the others are cut by the card.
export type CollageTile = {
    id: string
    x: number
    y: number
    w: number
    h: number
    round: "bottom" | "top"
    // false = only part of the full collage (from `lg`); the stacked phone
    // grid keeps to the photos, which pair up in its two columns.
    phone?: boolean
    image: ImageAsset
}

export const WORKS_CONTENT = {
    meta: {
        title: "Works",
        description: "Website, mobile and digital campaign work by Debarpan Dey — each project opens into its full case study.",
    },

    localNav: { label: "Work categories", cta: "Hire me" },

    hero: {
        title: ["Wake up.", "It’s show time."],
        text: "An architect’s training brings rigour to grids, hierarchy and flow. A visual designer’s eye brings the warmth. Together they shape products that feel considered at every size.",
        tiles: [
            { id: "bunk", x: 517, y: 0, w: 393, h: 348, round: "bottom", image: img("bunk-alcove.webp", 786, 697) },
            { id: "arrow", x: 934, y: 0, w: 246, h: 348, round: "bottom", phone: false, image: img("indigo-arrow.webp", 492, 696) },
            { id: "facades", x: 100, y: 372, w: 393, h: 298, round: "top", image: img("amber-facades.webp", 786, 595) },
            { id: "lotus", x: 517, y: 372, w: 393, h: 298, round: "top", image: img("lotus-temple.webp", 786, 595) },
            { id: "desk", x: 934, y: 372, w: 246, h: 298, round: "top", image: img("studio-desk.webp", 492, 595) },
        ] satisfies CollageTile[],
    },

    row: { cta: "View Full Case Study", pendingCta: "Case study is still cooking" },

    // What an empty category says until its first project lands.
    pending: "Projects for this category are on their way.",
}
