// Designer page content (from the Figma "HOME" frame). Everything the page
// shows comes from here, so copy and images change without touching layout.
//
// Images: put files in /public/img/<section>/ (e.g. /public/img/profile/)
// and set `src` to "/img/<section>/<file>". Any image left as null renders a designed
// fallback (monogram portrait, drawn phone screens, drawn wallpaper), so the
// page never shows a broken image.
//
// TODO(content): still missing from the client —
//   • experience details for Graphe, Sconto, Quatred Arts
//   • Hibiscus District phone screenshots + any further showcase slides
//   • macOS wallpaper image, and descriptions/links for each desktop project

export type ImageAsset = { src: string; alt: string; width: number; height: number }

export type Experience = {
    id: string
    company: string
    role?: string
    period?: string
    responsibilities?: string[]
    software?: string
    skills?: string
}

export type ShowcaseSlide = {
    id: string
    name: string
    description: string
    // Back phone (top, blurred) and front phone (bottom) screenshots, 9:19.5.
    screens: { back: ImageAsset | null; front: ImageAsset | null }
}

export type DesktopProject = {
    id: string
    name: string
    description: string
    href?: string // case study link, opened on double-click / Enter
    // Folder position on the desktop, as % of the laptop screen.
    position: { x: number; y: number }
}

export const DESIGNER_CONTENT = {
    // Mock-up clocks (device status bar, phones, Mac menu bar) show the real
    // time, live. undefined = the visitor's local time; set an IANA zone such
    // as "Asia/Kolkata" to always show Debarpan's own time instead.
    clock: { timeZone: undefined as string | undefined },

    meta: {
        title: "Designer",
        description: "UI-UX lead and digital designer based in Kolkata — product interfaces, visual design and architecture.",
    },

    hero: {
        // One entry per line of the headline.
        title: ["UI-UX Lead &", "Digital Designer currently", "based in 22° N & 88° E."],
    },

    profile: {
        name: "Debarpan",
        // 576×620 = 3× the 191.83×206.36 tile in the design (crisp on retina).
        portrait: {
            src: "/img/profile/profile.png",
            alt: "Portrait of Debarpan Dey in a black bandhgala and round sunglasses",
            width: 576,
            height: 620,
        } as ImageAsset | null,
        bio: ["UI/UX Designer focused on minimal systems,", "clean visuals, thoughtful details and human-centric design."],
        // Career path; the last step is the current one.
        path: ["Architect", "Visual Designer", "UI/UX Design Lead"],
        // Shown before the live clock starts (static HTML, no JS).
        statusTime: "9:41",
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

    showcase: {
        heading: ["Helping Businesses,", "Craft Interfaces."],
        accent: "Beautifully.",
        slides: [
            {
                id: "hibiscus-district",
                name: "Hibiscus District",
                description:
                    "Hibiscus District was designed as an immersive social experience driven by bold visual storytelling. Its distinctive aesthetic, intuitive navigation and consistent design create a premium identity.",
                screens: { back: null, front: null },
            },
        ] as ShowcaseSlide[],
    },

    desktop: {
        heading: ["Wake up.", "It’s show time."],
        wallpaper: null as ImageAsset | null,
        // Fallbacks for the live menu-bar clock (static HTML, no JS).
        menuDate: "Mon Jun 22",
        menuTime: "9:41 AM",
        projects: [
            {
                id: "flexworx",
                name: "Flexworx",
                description:
                    "Hibiscus District was designed as an immersive social experience driven by bold visual storytelling. Its distinctive aesthetic, intuitive navigation and consistent design create a premium identity.",
                position: { x: 7, y: 8 },
            },
            { id: "migravex", name: "Migravex", description: "", position: { x: 20.3, y: 19.7 } },
            { id: "hibiscus-district", name: "Hibiscus District", description: "", position: { x: 13.1, y: 32.5 } },
            { id: "urban-guest", name: "Urban Guest", description: "", position: { x: 29.6, y: 39.2 } },
            { id: "emf-tiles", name: "EMF Tiles", description: "", position: { x: 13.6, y: 51.8 } },
            { id: "sconto", name: "Sconto", description: "", position: { x: 38.2, y: 10.4 } },
        ] as DesktopProject[],
    },
}
