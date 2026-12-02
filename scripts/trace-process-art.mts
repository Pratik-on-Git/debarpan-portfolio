// Traces the process tiles (public/img/process/*-tile.webp) into the two-tone SVGs that
// ParticleGraphic animates (components/Application/Website/particles). Adapted from
// MRIGAVEX's scripts/trace-graphics.mts, which made the same kind of file. Run:
//
//     node scripts/trace-process-art.mts
//
// after replacing a webp (for instance with the client's original artwork). The
// SVG keeps the webp's size, 2× the 264px tile, so one unit is half a CSS pixel:
// the scale the particle behaviours were tuned at.
//
// Each tile is a halftone in two inks, so the trace has two tones on purpose; the
// in-between colours are resampling halos. The tones come from a two-way split of
// the image (Otsu's threshold), not fixed brightness levels, because the violet
// tile's dark ink is brighter than the teal tile's light one would need to be.
//
// sharp ships with Next (it optimises images), so it needs no dependency of its own.

import { readdirSync, writeFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import sharp from "sharp"

const FOLDER = new URL("../public/img/process/", import.meta.url)

// `core` is a point inside a solid light shape that the animation keeps whole and
// pulses (the Diagnose diamond, the Design square). Tiles without one have none.
const CORES: Record<string, { x: number; y: number } | undefined> = {
    diagnose: { x: 264, y: 262 },
    design: { x: 256, y: 251 },
}

// Thin lines and halftone dots touch the core shapes, so the core is found in the
// light mask opened by this radius (in pixels), which they don't survive.
const CORE_OPENING = 5
// A core bigger than this share of the picture has leaked into the halftone.
const CORE_MAX_SHARE = 0.06

const median = (values: number[]) => values.sort((a, b) => a - b)[values.length >> 1] ?? 0
const toHex = (values: number[]) => `#${values.map((value) => value.toString(16).padStart(2, "0")).join("").toUpperCase()}`

// Merges a mask into rectangles: horizontal runs, grown downwards.
function toRects(mask: Uint8Array, width: number, height: number, originX: number, originY: number) {
    const rects: string[] = []
    let [penX, penY] = [0, 0]
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            if (!mask[y * width + x]) continue
            let runEnd = x + 1
            while (runEnd < width && mask[y * width + runEnd]) runEnd++
            let rowEnd = y + 1
            const rowIsFull = (row: number) => {
                for (let column = x; column < runEnd; column++) if (!mask[row * width + column]) return false
                return true
            }
            while (rowEnd < height && rowIsFull(rowEnd)) rowEnd++
            for (let row = y; row < rowEnd; row++) mask.fill(0, row * width + x, row * width + runEnd)
            const [rectX, rectY] = [originX + x, originY + y]
            rects.push(`m${rectX - penX} ${rectY - penY}h${runEnd - x}v${rowEnd - y}h${x - runEnd}z`)
            ;[penX, penY] = [rectX, rectY]
        }
    }
    return rects.join("")
}

// Grows (or, on the inverted mask, shrinks) a mask by a disc of `radius` pixels.
function dilate(mask: Uint8Array, width: number, height: number, radius: number) {
    const out = new Uint8Array(mask.length)
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            if (!mask[y * width + x]) continue
            for (let dy = -radius; dy <= radius; dy++) {
                const row = y + dy
                if (row < 0 || row >= height) continue
                const span = Math.floor(Math.sqrt(radius * radius - dy * dy))
                out.fill(1, row * width + Math.max(0, x - span), row * width + Math.min(width - 1, x + span) + 1)
            }
        }
    }
    return out
}
const invert = (mask: Uint8Array) => mask.map((value) => 1 - value)
const erode = (mask: Uint8Array, width: number, height: number, radius: number) => invert(dilate(invert(mask), width, height, radius))

// The threshold that best splits the levels into two groups (Otsu's method).
function splitLevel(levels: number[]) {
    const histogram = new Array(256).fill(0)
    for (const level of levels) histogram[Math.round(level)]++
    const total = levels.length
    const sum = histogram.reduce((acc, count, level) => acc + count * level, 0)
    let [best, bestScore, belowCount, belowSum] = [0, -1, 0, 0]
    for (let level = 0; level < 256; level++) {
        belowCount += histogram[level]
        belowSum += histogram[level] * level
        const aboveCount = total - belowCount
        if (!belowCount || !aboveCount) continue
        const gap = belowSum / belowCount - (sum - belowSum) / aboveCount
        const score = belowCount * aboveCount * gap * gap
        if (score > bestScore) [best, bestScore] = [level, score]
    }
    return best + 0.5
}

async function trace(name: string) {
    const { data, info } = await sharp(fileURLToPath(new URL(`${name}-tile.webp`, FOLDER))).removeAlpha().raw().toBuffer({ resolveWithObject: true })
    const { width, height, channels } = info
    const luminance = (index: number) => (data[index * channels] + data[index * channels + 1] + data[index * channels + 2]) / 3

    // The crops once had black rounded corners baked in (now repainted, so the
    // tile can clip them with any corner shape); near-black pixels still take
    // no part in choosing the colours.
    const levels: number[] = []
    for (let index = 0; index < width * height; index++) if (luminance(index) > 12) levels.push(luminance(index))
    const threshold = splitLevel(levels)

    // The colours are the medians of each group's pixels well clear of the
    // threshold, which skips the halos.
    const margin = 25
    const samples: Record<"dark" | "light", number[][]> = { dark: [[], [], []], light: [[], [], []] }
    const isLight = new Uint8Array(width * height)
    for (let index = 0; index < width * height; index++) {
        const level = luminance(index)
        isLight[index] = level > threshold ? 1 : 0
        const group = level <= 12 ? null : level < threshold - margin ? samples.dark : level > threshold + margin ? samples.light : null
        group?.forEach((channel, c) => channel.push(data[index * channels + c]))
    }
    const dark = samples.dark.map(median)
    const light = samples.light.map(median)

    // Flood-fills the core out of the opened mask, then takes it back to its true
    // edge, so that it isn't cut up with the rest. `data-core` carries its box,
    // which the animation centres on and scales around.
    let corePath = ""
    const seed = CORES[name]
    if (seed) {
        const opened = dilate(erode(isLight, width, height, CORE_OPENING), width, height, CORE_OPENING)
        const region = new Uint8Array(width * height)
        const stack = [seed.y * width + seed.x]
        let size = 0
        while (stack.length) {
            const index = stack.pop() as number
            if (index < 0 || index >= region.length || !opened[index] || region[index]) continue
            region[index] = 1
            size++
            const x = index % width
            if (x > 0) stack.push(index - 1)
            if (x < width - 1) stack.push(index + 1)
            stack.push(index - width, index + width)
        }
        if (!size || size > width * height * CORE_MAX_SHARE) {
            console.warn(`${name}: no core at ${seed.x},${seed.y} (${size} px), traced without one`)
        } else {
            // One pixel of slack recovers the corners the opening rounded off.
            const grown = dilate(region, width, height, 1)
            const pixels: number[] = []
            for (let index = 0; index < grown.length; index++) {
                if (grown[index] && isLight[index]) {
                    isLight[index] = 0
                    pixels.push(index)
                }
            }
            const columns = pixels.map((index) => index % width)
            const rows = pixels.map((index) => Math.floor(index / width))
            const [left, top] = [Math.min(...columns), Math.min(...rows)]
            const [boxWidth, boxHeight] = [Math.max(...columns) - left + 1, Math.max(...rows) - top + 1]
            const mask = new Uint8Array(boxWidth * boxHeight)
            pixels.forEach((_, index) => {
                mask[(rows[index] - top) * boxWidth + columns[index] - left] = 1
            })
            corePath = `<path data-core="${left} ${top} ${boxWidth} ${boxHeight}" fill="${toHex(light)}" d="${toRects(mask, boxWidth, boxHeight, left, top)}"/>\n`
        }
    }

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
<rect width="${width}" height="${height}" fill="${toHex(dark)}"/>
<path fill="${toHex(light)}" d="${toRects(isLight, width, height, 0, 0)}"/>
${corePath}</svg>
`
    writeFileSync(new URL(`${name}.svg`, FOLDER), svg)
    console.log(`${name}.svg: ${toHex(dark)} / ${toHex(light)}, split at ${threshold}, ${corePath ? "core" : "no core"}, ${Math.round(svg.length / 1024)} KB`)
}

for (const file of readdirSync(FOLDER).filter((file) => file.endsWith("-tile.webp"))) await trace(file.slice(0, -"-tile.webp".length))
