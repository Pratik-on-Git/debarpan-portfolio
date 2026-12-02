import test from "node:test"
import assert from "node:assert/strict"
import { clampRadii, squirclePath, squircleRingMask } from "../lib/squircle.ts"

const points = (path: string) => [...path.matchAll(/[ML](-?[\d.]+) (-?[\d.]+)/g)].map((match) => [Number(match[1]), Number(match[2])])
const even = (radius: number) => ({ tl: radius, tr: radius, br: radius, bl: radius })

test("the outline stays inside the box and touches every edge", () => {
    const all = points(squirclePath(400, 300, even(50)))
    for (const [x, y] of all) {
        assert.ok(x >= 0 && x <= 400 && y >= 0 && y <= 300, `${x},${y} out of the box`)
    }
    assert.ok(all.some(([, y]) => y === 0))
    assert.ok(all.some(([x]) => x === 400))
    assert.ok(all.some(([, y]) => y === 300))
    assert.ok(all.some(([x]) => x === 0))
})

test("the corner starts and ends one radius from the corner", () => {
    const all = points(squirclePath(400, 300, even(50)))
    assert.deepEqual(all[0], [50, 0])
    // The top-right corner runs from (350, 0) to (400, 50).
    assert.ok(all.some(([x, y]) => x === 350 && y === 0))
    assert.ok(all.some(([x, y]) => x === 400 && y === 50))
})

test("K = 1.78 is squarer than a circle: the diagonal point sits nearer the corner", () => {
    const radius = 50
    const nearest = (k: number) => {
        const tl = points(squirclePath(400, 300, even(radius), k)).filter(([x, y]) => x <= radius && y <= radius)
        return Math.min(...tl.map(([x, y]) => Math.hypot(x, y)))
    }
    const circle = nearest(1)
    const squircle = nearest(1.78)
    // A circle's diagonal point is r(1 − 1/√2)·√2 from the corner.
    assert.ok(Math.abs(circle - radius * (Math.SQRT2 - 1)) < 0.5)
    assert.ok(squircle < circle - 4, `squircle ${squircle} vs circle ${circle}`)
})

test("oversized radii shrink together, as CSS does", () => {
    assert.deepEqual(clampRadii(100, 40, even(50)), even(20))
    assert.deepEqual(clampRadii(400, 300, even(50)), even(50))
})

test("the ring mask is an even-odd SVG of two outlines", () => {
    const mask = squircleRingMask(200, 100, even(24), 1.78, 1)
    assert.ok(mask.startsWith('url("data:image/svg+xml,'))
    const svg = decodeURIComponent(mask.slice(24, -2))
    assert.match(svg, /fill-rule="evenodd"/)
    assert.equal((svg.match(/Z/g) ?? []).length, 2)
})
