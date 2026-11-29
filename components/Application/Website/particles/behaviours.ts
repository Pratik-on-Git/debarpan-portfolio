// What makes each process tile move differently. The engine (engine.ts) owns the
// springs, timing and drawing; a behaviour only says where a tile wants to be. All
// distances are SVG units: source pixels, 2 per CSS pixel on a 264px desktop tile.
//
// Ported from MRIGAVEX's "From vision to value" stages (the same Diagnose / Design /
// Deliver / Sustain steps), where they were tuned on 728×574 graphics at about the
// same units per pixel. Each behaviour is built for the graphic it runs on, so
// positions are taken from its size rather than written in.

import type { ParticleStyle } from "@/lib/content/designer"

export type Point = { x: number; y: number }
export type Size = { width: number; height: number }

// A displacement and a brightness (0 to 1), written into a reused object because
// these functions run once per tile, per frame.
export type Force = { x: number; y: number; glow: number }

export type Tile = {
    x: number
    y: number
    fromFocusX: number
    fromFocusY: number
    radius: number
    // Fixed random values, so that tiles don't all move as one surface.
    strayX: number
    strayY: number
    reach: number
    jitter: number
    // Set by a behaviour's `prepare`, for values it would otherwise recompute each frame.
    angle: number
    band: number
    weight: number
}

export type Behaviour = {
    // Where motion is centred when the graphic has no core element to centre on
    // (the engine falls back to the graphic's centre).
    focus?: Point
    prepare?: (tile: Tile) => void

    introDelay: (tile: Tile) => number
    // `left` runs from 1 to 0 as the tile lands, and `force` is its offset from home.
    introOffset: (tile: Tile, left: number, force: Force) => void
    introLagMs: number
    coreIntroDelayMs?: number

    hover: (tile: Tile, pointer: Point, focus: Point, force: Force, time: number) => void
    coreHover?: (pointer: Point, focus: Point, force: Force) => void

    // The base-state animation, which runs without a break while the tile is in
    // view, as a function of the page's clock. It repeats, so the tiles never pause.
    ambient: (tile: Tile, time: number, force: Force) => void
    // How often the core kicks and flashes, in time with the ambient animation.
    coreBeatMs?: number
}

const TAU = Math.PI * 2

// The signed shortest distance between two angles, from -π to π.
const angleBetween = (a: number, b: number) => {
    const turn = (a - b) % TAU
    return turn > Math.PI ? turn - TAU : turn < -Math.PI ? turn + TAU : turn
}

// Turns a tile back around the focus by `turn` radians, to wind a picture into place.
const rotateBack = (tile: Tile, turn: number, force: Force) => {
    const cos = Math.cos(turn)
    const sin = Math.sin(turn)
    force.x = tile.fromFocusX * cos - tile.fromFocusY * sin - tile.fromFocusX
    force.y = tile.fromFocusX * sin + tile.fromFocusY * cos - tile.fromFocusY
}

// Scan (Diagnose): examining. A scan line reveals the picture from the top, rings
// contract on to the diamond as if focusing on it, and the cursor is a lens with
// crosshairs, echoing the ones drawn in the tile.
const SCAN_SPEED = 0.2 // units per ms
const SCAN_EVERY_MS = 1900
const SCAN_SPACING = SCAN_SPEED * SCAN_EVERY_MS
const SCAN_WIDTH = 40
const SCAN_NUDGE = 10
const LENS_RADIUS = 190
const LENS_PUSH = 26
const CROSSHAIR_WIDTH = 20
const CROSSHAIR_REACH = 300
const CROSSHAIR_PART = 16

const scan = (size: Size): Behaviour => ({
    introLagMs: 0,
    coreIntroDelayMs: 420,
    introDelay: (tile) => (tile.y / size.height) * 850 + tile.jitter * 100,
    introOffset: (tile, left, force) => {
        force.x = tile.strayX * 40 * left
        force.y = -26 * left
    },
    hover: (tile, pointer, _focus, force) => {
        const dx = tile.x - pointer.x
        const dy = tile.y - pointer.y
        const distance = Math.sqrt(dx * dx + dy * dy) || 1
        if (distance < LENS_RADIUS) {
            const edge = distance / LENS_RADIUS
            // Strongest halfway out, and zero at the centre, as a magnifying glass bulges.
            const strength = edge * (1 - edge) * 4
            force.x += (dx / distance) * strength * LENS_PUSH
            force.y += (dy / distance) * strength * LENS_PUSH
            force.glow += (1 - edge) * 0.9
        }
        const alongX = Math.exp(-((dy / CROSSHAIR_WIDTH) ** 2)) * Math.exp(-((dx / CROSSHAIR_REACH) ** 2))
        const alongY = Math.exp(-((dx / CROSSHAIR_WIDTH) ** 2)) * Math.exp(-((dy / CROSSHAIR_REACH) ** 2))
        // The lines part the particles as well as light them: in a bright field,
        // brightness alone doesn't read as a line.
        force.x += Math.sign(dx) * alongY * CROSSHAIR_PART
        force.y += Math.sign(dy) * alongX * CROSSHAIR_PART
        force.glow += (alongX + alongY) * 1.4
    },
    coreBeatMs: SCAN_EVERY_MS,
    ambient: (tile, time, force) => {
        const phase = (tile.radius + time * SCAN_SPEED) % SCAN_SPACING
        const band = (phase > SCAN_SPACING / 2 ? phase - SCAN_SPACING : phase) / SCAN_WIDTH
        if (Math.abs(band) > 2.5) return
        const strength = Math.exp(-band * band)
        const radius = tile.radius || 1
        force.x -= (tile.fromFocusX / radius) * strength * SCAN_NUDGE
        force.y -= (tile.fromFocusY / radius) * strength * SCAN_NUDGE
        force.glow += strength * 1.2
    },
})

// Pinwheel (Design): shaping. The picture wipes round the square, three blades of
// light turn slowly, and the arms bend toward the cursor as if being drawn into a
// new form.
const PINWHEEL_LAP_MS = 6000
const PINWHEEL_BLADES = 3
const PINWHEEL_NUDGE = 11
const BEND_REACH = 320
const BEND_SPREAD = 0.9 // radians
const BEND = 52

const pinwheel = (): Behaviour => {
    // Runs once per tile but only changes with the pointer, which is a new object
    // each time it moves, so the last answer is kept rather than recomputed.
    let bendPointer: Point | null = null
    let bendAngle = 0
    return {
        prepare: (tile) => {
            tile.angle = Math.atan2(tile.fromFocusY, tile.fromFocusX)
        },
        introLagMs: 160,
        introDelay: (tile) => (((tile.angle + Math.PI / 2 + TAU) % TAU) / TAU) * 900 + tile.jitter * 120,
        introOffset: (tile, left, force) => rotateBack(tile, 0.55 * left, force),
        hover: (tile, pointer, focus, force) => {
            if (pointer !== bendPointer) {
                bendPointer = pointer
                bendAngle = Math.atan2(pointer.y - focus.y, pointer.x - focus.x)
            }
            const turn = angleBetween(bendAngle, tile.angle)
            const off = turn / BEND_SPREAD
            const bend = turn * Math.exp(-off * off) * Math.min(1, tile.radius / BEND_REACH) * BEND
            force.x += -Math.sin(tile.angle) * bend
            force.y += Math.cos(tile.angle) * bend
            // The ray the cursor is pointing along lights up all the way out.
            force.glow += Math.exp(-((turn / 0.3) ** 2)) * 0.9
        },
        coreBeatMs: PINWHEEL_LAP_MS / PINWHEEL_BLADES,
        ambient: (tile, time, force) => {
            const blade = Math.cos(PINWHEEL_BLADES * (tile.angle - (time / PINWHEEL_LAP_MS) * TAU))
            if (blade <= 0) return
            const strength = blade ** 3 * Math.min(1, tile.radius / 60)
            force.x += -Math.sin(tile.angle) * strength * PINWHEEL_NUDGE
            force.y += Math.cos(tile.angle) * strength * PINWHEEL_NUDGE
            force.glow += strength * 1.15
        },
    }
}

// Drive (Deliver): pressing on. The picture sweeps in from the left, fronts keep
// driving across it the way the chevrons point, and rings spread from the cursor.
const DRIVE_SPEED = 0.3 // units per ms
const DRIVE_SPACING = 520
const DRIVE_WIDTH = 46
const DRIVE_NUDGE = 13
const RIPPLE_SPEED = 0.28 // units per ms
const RIPPLE_SPACING = 110
const RIPPLE_WIDTH = 26
const RIPPLE_RADIUS = 300
const RIPPLE_PUSH = 22

const drive = (size: Size): Behaviour => ({
    introLagMs: 320,
    coreIntroDelayMs: 400,
    introDelay: (tile) => (tile.x / size.width) * 850 + tile.jitter * 120,
    introOffset: (tile, left, force) => {
        force.x = -70 * left
        force.y = tile.strayY * 30 * left
    },
    hover: (tile, pointer, _focus, force, time) => {
        const dx = tile.x - pointer.x
        const dy = tile.y - pointer.y
        const distance = Math.sqrt(dx * dx + dy * dy) || 1
        if (distance >= RIPPLE_RADIUS) return
        const phase = (((distance - time * RIPPLE_SPEED) % RIPPLE_SPACING) + RIPPLE_SPACING) % RIPPLE_SPACING
        const band = (phase > RIPPLE_SPACING / 2 ? phase - RIPPLE_SPACING : phase) / RIPPLE_WIDTH
        const strength = Math.exp(-band * band) * (1 - distance / RIPPLE_RADIUS)
        force.x += (dx / distance) * strength * RIPPLE_PUSH
        force.y += (dy / distance) * strength * RIPPLE_PUSH
        force.glow += strength * 1.6
    },
    coreBeatMs: DRIVE_SPACING / DRIVE_SPEED,
    ambient: (tile, time, force) => {
        const phase = (((tile.x - time * DRIVE_SPEED) % DRIVE_SPACING) + DRIVE_SPACING) % DRIVE_SPACING
        const band = (phase > DRIVE_SPACING / 2 ? phase - DRIVE_SPACING : phase) / DRIVE_WIDTH
        if (Math.abs(band) > 2.5) return
        const strength = Math.exp(-band * band)
        force.x += strength * DRIVE_NUDGE
        force.y += tile.strayY * strength * DRIVE_NUDGE * 0.6
        force.glow += strength * 1.3
    },
})

// Breathe (Sustain): holding steady. The picture dissolves in everywhere at once,
// the infinity's ribbons then loosen and re-form slowly, the two eyes stir with
// each breath, and the cursor keeps a clear space around it.
//
// The ribbons are measured on one ellipse round the loop's crossing, as fractions
// of the graphic's width, read off the traced Sustain tile: the infinity spans the
// whole width, about 0.6 of it tall, with its eyes 17% in from either side.
const LOOP_TILT = 0.035 // radians: the right eye sits a little lower
const LOOP_SQUASH = 1.6
const LOOP_RIBBON = 0.36 // the ribbons' middle, along the ellipse's long axis
const LOOP_SPREAD = 0.28
const LOOP_EYES = [
    { x: 0.176, y: 0.473 },
    { x: 0.828, y: 0.496 },
]
const EYE_SPAN = 0.16
const BREATH_MS = 4200
const BREATH_DEPTH = 0.04 // of a tile's distance from the focus
const HALO_RADIUS = 120
const HALO_WIDTH = 34

const breathe = (size: Size): Behaviour => ({
    prepare: (tile) => {
        const alongX = tile.fromFocusX * Math.cos(LOOP_TILT) + tile.fromFocusY * Math.sin(LOOP_TILT)
        const alongY = (-tile.fromFocusX * Math.sin(LOOP_TILT) + tile.fromFocusY * Math.cos(LOOP_TILT)) * LOOP_SQUASH
        tile.angle = Math.atan2(alongY, alongX)
        const offRibbon = (Math.hypot(alongX, alongY) - LOOP_RIBBON * size.width) / (LOOP_SPREAD * size.width)
        tile.band = Math.exp(-offRibbon * offRibbon)
        tile.weight = 0
        for (const eye of LOOP_EYES) {
            const off = Math.hypot(tile.x - eye.x * size.width, tile.y - eye.y * size.height) / (EYE_SPAN * size.width)
            tile.weight = Math.max(tile.weight, Math.exp(-off * off))
        }
    },
    introLagMs: 480,
    introDelay: (tile) => tile.jitter * 900,
    introOffset: (tile, left, force) => {
        force.x = tile.fromFocusX * 0.06 * left
        force.y = tile.fromFocusY * 0.06 * left
    },
    hover: (tile, pointer, _focus, force) => {
        const dx = tile.x - pointer.x
        const dy = tile.y - pointer.y
        const distance = Math.sqrt(dx * dx + dy * dy) || 1
        const off = (distance - HALO_RADIUS) / HALO_WIDTH
        if (off > 3) return
        const ring = Math.exp(-off * off)
        const push = (distance < HALO_RADIUS ? (HALO_RADIUS - distance) * 0.55 : 0) + ring * 10
        force.x += (dx / distance) * push
        force.y += (dy / distance) * push
        force.glow += ring * 1.6
    },
    ambient: (tile, time, force) => {
        const rise = 0.5 + 0.5 * Math.sin((time / BREATH_MS) * TAU)
        // Squared, and only on the ribbons, so the corners hold still and the whole
        // picture is at its crisp, exact self for part of every breath.
        const breath = rise * rise
        const depth = breath * tile.band * BREATH_DEPTH
        force.x += tile.fromFocusX * depth + tile.strayX * tile.weight * rise * 12
        force.y += tile.fromFocusY * depth + tile.strayY * tile.weight * rise * 12
        force.glow += breath * tile.band * 0.85
    },
})

export const BEHAVIOURS: Record<ParticleStyle, (size: Size) => Behaviour> = { scan, pinwheel, drive, breathe }
