// Geometry of the site's continuous ("squircle") corner, for browsers that
// can't draw it themselves. Chrome and Edge render `corner-shape:
// superellipse(K)` natively (app/globals.css turns it on for every rounded
// box); Safari — every browser on iOS — and Firefox don't, so
// components/Application/SquirclePolyfill.tsx draws the same curve with a
// `clip-path: path()` built here. Pure module (no DOM), so `node --test` can
// load it.
//
// The curve is CSS's: `superellipse(K)` is the corner of |x|^n + |y|^n = 1
// with n = 2^K, scaled to the corner's border radius. K = 1 is the round
// corner (n = 2), K = 2 the classic squircle (n = 4); the site uses 1.78,
// Figma's 60% "iOS" corner smoothing (see `--pf-corner-k`).

export const DEFAULT_CORNER_K = 1.78

// Points per corner. The polyline is drawn at the element's own px size, so
// 16 segments keep the deviation from the true curve well under 0.1px for
// the largest radius on the site (50px).
const SEGMENTS = 16

export type Radii = { tl: number; tr: number; br: number; bl: number }

// CSS's own rule for oversized radii: when two adjacent radii add up to more
// than their side, all of them shrink by the same factor.
export function clampRadii(width: number, height: number, radii: Radii): Radii {
    const factor = Math.min(1, width / (radii.tl + radii.tr || 1), width / (radii.bl + radii.br || 1), height / (radii.tl + radii.bl || 1), height / (radii.tr + radii.br || 1))
    return { tl: radii.tl * factor, tr: radii.tr * factor, br: radii.br * factor, bl: radii.bl * factor }
}

const round = (value: number) => Math.round(value * 100) / 100

// One corner, from the point on the first edge to the point on the second,
// as path commands. `(cx, cy)` is the box's corner, `(dx, dy)` points into
// the box along x and y, and `startOnX` says which edge the walk starts on
// (the path runs clockwise).
function corner(cx: number, cy: number, dx: number, dy: number, radius: number, n: number, startOnX: boolean) {
    if (radius <= 0) return `L${round(cx)} ${round(cy)}`
    const exponent = 2 / n
    let commands = ""
    for (let step = 0; step <= SEGMENTS; step++) {
        const t = ((startOnX ? SEGMENTS - step : step) / SEGMENTS) * (Math.PI / 2)
        // Distance in from the corner along each edge: (0, r) at t = 0,
        // (r, 0) at t = π/2.
        const alongX = radius * (1 - Math.cos(t) ** exponent)
        const alongY = radius * (1 - Math.sin(t) ** exponent)
        commands += `L${round(cx + dx * alongX)} ${round(cy + dy * alongY)}`
    }
    return commands
}

// The closed outline of a `width` × `height` box with superellipse corners,
// inset by `inset` px on every side (radii shrink by the same amount, as
// CSS's inner border edge does). Clockwise from the top edge.
export function squirclePath(width: number, height: number, radii: Radii, k = DEFAULT_CORNER_K, inset = 0) {
    const n = 2 ** k
    const { tl, tr, br, bl } = clampRadii(width, height, radii)
    const [x0, y0, x1, y1] = [inset, inset, width - inset, height - inset]
    const r = (value: number) => Math.max(0, value - inset)
    return (
        `M${round(x0 + r(tl))} ${round(y0)}` +
        corner(x1, y0, -1, 1, r(tr), n, true) +
        corner(x1, y1, -1, -1, r(br), n, false) +
        corner(x0, y1, 1, -1, r(bl), n, true) +
        corner(x0, y0, 1, 1, r(tl), n, false) +
        "Z"
    )
}

// The border's ring, as an SVG data URI for a CSS mask: what the element's
// border paints along the curve. The ring runs out to the box's square edge,
// not to the outer curve: the element's clip path cuts that curve once, and
// a second anti-aliased edge there would let whatever is underneath (a
// picture filling the card) show through as a fringe outside the border.
export function squircleRingMask(width: number, height: number, radii: Radii, k: number, borderWidth: number) {
    const d = `M0 0H${round(width)}V${round(height)}H0Z` + squirclePath(width, height, radii, k, borderWidth)
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${round(width)}" height="${round(height)}" viewBox="0 0 ${round(width)} ${round(height)}"><path fill-rule="evenodd" d="${d}"/></svg>`
    return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}
