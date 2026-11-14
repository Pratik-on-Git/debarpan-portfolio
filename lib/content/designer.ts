// Designer page content (Figma "HOME — Apple style" frame). Everything the
// page shows comes from here, so copy and images change without touching
// layout.
//
// Images: put files in /public/img/<section>/ (e.g. /public/img/profile/)
// and set `src` to "/img/<section>/<file>". Any image left as null renders a
// designed fallback (monogram portrait, drawn phone screens, drawn halftone
// artwork), so the page never shows a broken image.
//
// Emphasis: in strings marked "**…** emphasis", wrap the bright words in
// double asterisks — the rest renders in the muted colour (see Emphasis.tsx).
//
// TODO(content): still missing from the client —
//   • experience details for Graphe, Sconto, Quatred Arts
//   • Hibiscus District phone screenshots, and real projects for the
//     "Project Two" / "Project Three" placeholders (name, summary, artwork,
//     case-study links) — the design itself marks these as placeholders
//   • the "Projects shipped" figure (the design shows "00+")
//   • process artwork (01.png, "Modular lilac pinwheel", "Converging
//     ribbons", "Endless Loop") — drawn halftone fallbacks are used until then

export type ImageAsset = { src: string; alt: string; width: number; height: number }

// Drawn halftone artwork (components/Application/Website/designer/Artwork.tsx).
export type ArtMotif = "rings" | "pinwheel" | "chevron" | "loop"
export type ArtTone = "blue" | "amber" | "teal" | "violet" | "pink"
export type Art = { motif: ArtMotif; tone: ArtTone; image?: ImageAsset | null }

// What fills the right side of a project card: two phones (back, cropped by
// the top edge, and front) or a piece of artwork.
export type ProjectVisual =
    | { kind: "phones"; back: ImageAsset | null; front: ImageAsset | null }
    | { kind: "art"; art: Art }

export type Experience = {
    id: string
    company: string
    role?: string
    period?: string
    responsibilities?: string[]
    software?: string
    skills?: string
}

export type HighlightSlide = {
    id: string
    name: string
    description: string
    href?: string // case study; without one the button reads "coming soon"
    visual: ProjectVisual
}

// Positions are design pixels on the 1180 × 760 "closer look" stage.
export type Hotspot = {
    id: string
    title: string
    text: string
    pin: { x: number; y: number }
    callout: { x: number; y: number; width: number }
}

export type Layer = { id: string; title: string; text: string }

export type Stat = { value: string; label: string }

export type WorkProject = {
    id: string
    tag: string
    name: string
    summary: string
    href?: string
    visual: ProjectVisual
}

export type ProcessStep = { id: string; title: string; text: string; art: Art }

const PROFILE_PORTRAIT: ImageAsset = {
    src: "/img/profile/profile.png",
    alt: "Portrait of Debarpan Dey in a black bandhgala and round sunglasses",
    width: 576,
    height: 620,
}

export const DESIGNER_CONTENT = {
    // Mock-up clocks (phone status bars) show the real time, live.
    // undefined = the visitor's local time; set an IANA zone such as
    // "Asia/Kolkata" to always show Debarpan's own time instead.
    clock: { timeZone: undefined as string | undefined },

    meta: {
        title: "Designer",
        description: "UI-UX lead and visual designer based in Kolkata — product interfaces, visual design and architecture.",
    },

    // Sticky local nav under the site header. `id`s match the section ids.
    localNav: {
        label: "Designer",
        items: [
            { id: "overview", label: "Overview" },
            { id: "work", label: "Work" },
            { id: "process", label: "Process" },
            { id: "about", label: "About" },
        ],
        cta: "Hire me",
    },

    hero: {
        // One entry per line of the headline. "**…** emphasis".
        title: ["**UI-UX Lead &**", "**Visual Designer** currently", "based in 22° N & 88° E."],
    },

    profile: {
        name: "Debarpan",
        // 576×620 = 3× the 191.83×206.36 tile in the design (crisp on retina).
        portrait: PROFILE_PORTRAIT as ImageAsset | null,
        bio: ["UI/UX Designer focused on minimal systems,", "clean visuals, thoughtful details and human-centric design."],
        // Career path; the last step is the current one.
        path: ["Architect", "Visual Designer", "UI/UX Design Lead"],
    },

    experience: [
        {
            id: "sugam-homes",
            company: "Sugam Homes",
            role: "Associate Architect & Designer",
            period: "Nov ‘20 – Nov ‘21",
            responsibilities: [
                "Designing floor plan layouts and create 3D visualization.",
                "Reviewing floor plan drawing before site execution.",
                "Drawing sectional plans, floor plans, site visitations, on-site grid layout for pipelines.",
                "HVAC drawings for architectural studios.",
                "Quality check for sample flats.",
            ],
            software: "Adobe Creative Cloud, Figma, Autodesk AutoCad, Lumion Pro, 3D Max, Trimble Sketchup, Revit 3D",
            skills: "Architectural drawing, Building analysis, Space management & definitions, On-site execution overview.",
        },
        { id: "graphe", company: "Graphe" },
        { id: "sconto", company: "Sconto" },
        { id: "quatred-arts", company: "Quatred Arts" },
    ] as Experience[],

    highlights: {
        title: "Get the highlights.",
        seeAll: "See all work",
        heading: ["Helping Businesses,", "Craft Interfaces."],
        accent: "Beautifully.",
        cta: "View Project",
        slides: [
            {
                id: "hibiscus-district",
                name: "Hibiscus District",
                description:
                    "Hibiscus District was designed as an immersive social experience driven by bold visual storytelling. Its distinctive aesthetic, intuitive navigation and consistent design create a premium identity.",
                visual: { kind: "phones", back: null, front: null },
            },
            {
                id: "project-two",
                name: "Project Two",
                description: "One line on the problem solved and the result. Replace with your project summary.",
                visual: { kind: "art", art: { motif: "pinwheel", tone: "pink" } },
            },
            {
                id: "project-three",
                name: "Project Three",
                description: "One line on the problem solved and the result. Replace with your project summary.",
                visual: { kind: "art", art: { motif: "loop", tone: "pink" } },
            },
        ] as HighlightSlide[],
    },

    closerLook: {
        eyebrow: "Craft",
        title: "Take a closer look.",
        intro: "The difference is in the details you stop noticing. Tap in and they are all still there.",
        hotspots: [
            {
                id: "imagery",
                title: "Imagery",
                text: "Photography treated like type: cropped with intent.",
                pin: { x: 200, y: 170 },
                callout: { x: 20, y: 352, width: 222 },
            },
            {
                id: "type-scale",
                title: "Type scale",
                text: "Five sizes, one family. Hierarchy you read at a glance.",
                pin: { x: 650, y: 182 },
                callout: { x: 706, y: 160, width: 242 },
            },
            {
                id: "states",
                title: "States",
                text: "Active, resting, disabled. Every state designed.",
                pin: { x: 1068, y: 383 },
                callout: { x: 890, y: 444, width: 242 },
            },
            {
                id: "radius",
                title: "Radius",
                text: "One corner language, from buttons to cards.",
                pin: { x: 178, y: 558 },
                callout: { x: 244, y: 458, width: 242 },
            },
        ] as Hotspot[],
    },

    anatomy: {
        eyebrow: "Under the surface",
        title: "Every layer, on purpose.",
        intro: "What looks simple is four decisions, stacked precisely on top of each other.",
        // Top to bottom, as stacked on the stage.
        layers: [
            { id: "interface", title: "Interface", text: "What people see and touch." },
            { id: "type", title: "Type and colour", text: "Voice, hierarchy and mood." },
            { id: "structure", title: "Structure", text: "Layout that explains itself." },
            { id: "grid", title: "Grid", text: "The invisible rules underneath." },
        ] as Layer[],
    },

    experienceStats: {
        eyebrow: "Experience",
        title: ["Built on structure.", "Finished with feeling."],
        // "**…** emphasis"
        intro: "An architect’s training brings **rigour to grids, hierarchy and flow**. A visual designer’s eye brings the warmth. Together they shape products that feel **considered at every size**.",
        stats: [
            { value: "2020", label: "Designing professionally since" },
            { value: "4", label: "Studios and product teams" },
            { value: "3", label: "Disciplines: architecture, visual and UI/UX" },
            // TODO(content): real number.
            { value: "00+", label: "Projects shipped (placeholder — add your number)" },
        ] as Stat[],
    },

    work: {
        title: "Selected work.",
        subtitle: "Take a closer look.",
        featuredCta: "View Project",
        cardCta: "View case study",
        // The first project is the large featured card; the rest pair up below.
        projects: [
            {
                id: "hibiscus-district",
                tag: "Social · Mobile app",
                name: "Hibiscus District",
                summary: "An immersive social experience driven by bold visual storytelling, intuitive navigation and a consistent, premium identity.",
                visual: { kind: "phones", back: null, front: null },
            },
            {
                id: "project-two",
                tag: "Web · Dashboard",
                name: "Project Two",
                summary: "One line on the problem solved and the result. Replace with your project summary.",
                visual: { kind: "art", art: { motif: "pinwheel", tone: "pink" } },
            },
            {
                id: "project-three",
                tag: "Brand · Identity",
                name: "Project Three",
                summary: "One line on the problem solved and the result. Replace with your project summary.",
                visual: { kind: "art", art: { motif: "loop", tone: "pink" } },
            },
        ] as WorkProject[],
    },

    process: {
        title: "Every Move",
        accent: "Matters.",
        intro: "The design process began with research and exploration, turning insights into clear ideas. Through sketching, prototyping and careful iteration, each detail evolved into a cohesive user experience.",
        steps: [
            {
                id: "diagnose",
                title: "Diagnose",
                text: "Begin with an honest, unfiltered diagnosis of where the challenge truly lies.",
                art: { motif: "rings", tone: "blue" },
            },
            {
                id: "design",
                title: "Design",
                text: "Co-create an ambitious transformation architecture grounded in actual capability.",
                art: { motif: "pinwheel", tone: "amber" },
            },
            {
                id: "deliver",
                title: "Deliver",
                text: "Stay engaged through implementation, including its most demanding moments.",
                art: { motif: "chevron", tone: "teal" },
            },
            {
                id: "sustain",
                title: "Sustain",
                text: "Develop the independence to sustain and evolve what has been built.",
                art: { motif: "loop", tone: "violet" },
            },
        ] as ProcessStep[],
    },

    about: {
        label: "About",
        portrait: PROFILE_PORTRAIT as ImageAsset | null,
        // "**…** emphasis"
        text: "I started out drawing buildings and now **design the interfaces people live in every day**. The scale changed. The discipline did not: clear structure, honest materials, and **details you only notice when they are missing**.",
    },

    cta: {
        title: "Let’s make it",
        accent: "feel effortless.",
        lead: "Have a product, a brand or an idea that deserves more care? Tell me about it.",
        label: "Start a project",
    },
}
