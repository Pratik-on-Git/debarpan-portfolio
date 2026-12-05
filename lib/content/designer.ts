// Designer page content (Figma "HOME — Apple style" frame). Everything the
// page shows comes from here, so copy and images change without touching
// layout.
//
// Images: put files in /public/img/<section>/ (e.g. /public/img/profile/)
// and set `src` to "/img/<section>/<file>". Any image left as null renders a
// designed fallback (monogram portrait, drawn phone screens, drawn halftone
// artwork), so the page never shows a broken image.
//
// Emphasis: in strings marked "**…** emphasis", wrap the highlighted words
// in double asterisks (see Emphasis.tsx).
//
import { caseStudyHref } from "./projects"

// TODO(content): still missing from the client —
//   • Hibiscus District phone screenshots, The QA website image and its
//     case study ("View Project" reads "coming soon" until then)
//   • the original Flexworx and Tata Tiscon images (their slides and case
//     studies use 1× crops from the design exports)
//   • more highlight slides (the design's cards 3 and 4 are copies of card 1)
//   • the original process artwork files (01.png, "Modular lilac pinwheel",
//     "Converging ribbons", "Endless Loop") — /public/img/process/ holds 2×
//     crops from the design export until then

export type ImageAsset = { src: string; alt: string; width: number; height: number }

// Drawn halftone artwork (components/Application/Website/designer/Artwork.tsx).
export type ArtMotif = "rings" | "pinwheel" | "chevron" | "loop"
export type ArtTone = "blue" | "amber" | "teal" | "violet" | "pink"
// How a particle artwork moves (components/Application/Website/particles/behaviours.ts):
// scan = Diagnose, pinwheel = Design, drive = Deliver, breathe = Sustain.
export type ParticleStyle = "scan" | "pinwheel" | "drive" | "breathe"
// `particles` brings the artwork to life: `src` is a two-tone trace of the image
// (scripts/trace-process-art.mts) that a WebGL canvas draws as moving particles.
export type ParticleArt = { src: string; style: ParticleStyle }
// `rotate` turns the image 180° in place (object-cover still centres and
// crops it to the box) — a source photo the design flips for the card, like
// Tata Tiscon's upside-down chamber. `scale`, `offsetX`/`offsetY` (% of frame)
// and `blur` apply Figma's crop zoom, pan and subtle softening to full-bleed
// photos; `unoptimized` serves the original 100% source file without Next.js
// re-encoding.
export type Art = { motif: ArtMotif; tone: ArtTone; image?: ImageAsset | null; rotate?: 180; scale?: number; offsetX?: number; offsetY?: number; blur?: number; unoptimized?: boolean; particles?: ParticleArt | null }

// What fills the right side of a highlight card: two phones (back, cropped
// by the top edge, and front) on a periwinkle glow, or a full-bleed image that
// fades into the card from the left (drawn artwork until the image exists).
// `back`/`front` are screenshots the CSS phones draw a frame around; `renders`
// are the design's own device renders (frame and shadow baked in, background
// removed, already cut by the card's edges) and replace the CSS phones.
export type PhoneRenders = { back: ImageAsset; front: ImageAsset }
export type ProjectVisual =
    | { kind: "phones"; back: ImageAsset | null; front: ImageAsset | null; renders?: PhoneRenders }
    // `fit: "full"` spans the whole card (a 2× 1180×670 export) instead of the
    // usual right ~75% crop — for a source photo sized to the whole card.
    // `fade` is the black-to-transparent gradient's own width, in cqw — the
    // design's default is 78.42 (the right-75% crop's own convention); a
    // full-bleed photo can ask for a wider, more gradual fade (Tata Tiscon's
    // is ~100, so it never fully clears on the right).
    | { kind: "art"; art: Art; fit?: "full"; fade?: number }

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
    // The card's headline, one entry per line.
    heading: string[]
    // Optional gradient line under the headline ("Beautifully.").
    accent?: string
    description: string
    // Optional desktop max-width of the description in cqw (defaults to 37.3).
    descriptionWidth?: number
    href?: string // case study; without one the button reads "coming soon"
    visual: ProjectVisual
}

// `live` adds the pulsing green dot ("12 • Projects Live").
export type Stat = { value: string; label: string; live?: boolean }

export type ProcessStep = { id: string; title: string; text: string; art: Art }

// Process tiles: 528px squares (2× the 264px tile), cut from the design
// export. TODO(content): swap in the original artwork files when shared.
const processArt = (name: string): ImageAsset => ({ src: `/img/process/${name}-tile.webp`, alt: "", width: 528, height: 528 })
// Their traces, which the particles draw: rerun the script after replacing a webp.
const processParticles = (name: string, style: ParticleStyle): ParticleArt => ({ src: `/img/process/${name}.svg`, style })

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
            { id: "experience", label: "Experience" },
            { id: "work", label: "Work" },
            { id: "process", label: "Process" },
        ],
        cta: "Hire me",
    },

    hero: {
        // One entry per line of the headline. "**…** emphasis" (bright).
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
            id: "quatred-arts",
            company: "Quatred Arts",
            // A "\n" in the role starts a new line, as in the design.
            role: "Design Lead",
            period: "Jan ‘25 – Present",
            responsibilities: [
                "Drive design strategy across client accounts, supporting 30% business growth.",
                "Lead and mentor 04 designers from ideation to developer handoff.",
                "Led product design from concept to launch.",
                "Own end-to-end design, pitches and stakeholder communication for 12 clients. Lead product and pitch design across 05 concurrent projects.",
            ],
            software: "Figma.",
            skills: "Business thinking, Leadership, User Research, Client understanding, UI, UX, Design systems, Product thinking, Prototyping, Cross-Functional communication, Tech awareness, Accessibility.",
        },
        {
            id: "sconto",
            company: "Sconto",
            role: "Senior\nProduct Designer",
            period: "Aug ‘22 – Jan ‘25",
            responsibilities: [
                "Managed and mentored 02 designers across the ‘Sconto’ mobile application milestones.",
                "Shaped design and processes as one of the 05 founding members.",
                "Led product design from concept to launch.",
                "Built the design system and streamlined developer hand-off.",
            ],
            software: "Adobe Photoshop, Adobe Illustrator & Figma.",
            skills: "User Research, UI, UX, Design systems, Product thinking, Prototyping, Cross-Functional communication, Tech awareness, Accessibility.",
        },
        {
            id: "graphe",
            company: "Graphe",
            role: "Senior\nVisual Designer",
            period: "Nov ‘21 – July ‘22",
            responsibilities: [
                "Handling 08 social media clients for design deliveries, branding and printing assets.",
                "Designed solutions across web and mobile platforms, contributing to wireframes, prototypes, and visual design assets.",
                "Collaborated with senior designers and clients to deliver design solutions aligned with brand and business objectives.",
            ],
            software: "Adobe Photoshop, Adobe Illustrator & Figma.",
            skills: "Typography, Colour Theory, Visual Hierarchy, Banding, Design Strategy Layout, Interface Designs, Prototyping.",
        },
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
    ] as Experience[],

    // Section 2 ("Experience"): headline, two-tone lead, four figures.
    experienceStats: {
        eyebrow: "Experience",
        title: ["Serious structure.", "With a lil’ plot twist."],
        // "**…** emphasis" (orange)
        intro: "An architect’s training brings **rigour to grids, hierarchy and flow**. A visual designer’s eye brings the warmth. Together they shape products that feel **considered at every size**.",
        stats: [
            { value: "2019", label: "Designing professionally since" },
            { value: "04", label: "Studios and Product teams" },
            { value: "03", label: "Disciplines: Architecture, Visual Designer and UI/UX Designer" },
            { value: "12", label: "Projects Live", live: true },
        ] as Stat[],
    },

    // Section 3 ("Work"): the highlights gallery.
    highlights: {
        title: "Get the highlights.",
        seeAll: "See all work",
        cta: "View Project",
        pendingCta: "Still Cooking",
        allWorks: "All Works",
        slides: [
            {
                id: "hibiscus-district",
                name: "Hibiscus District",
                heading: ["Helping Businesses,", "Craft Interfaces."],
                accent: "Beautifully.",
                description:
                    "Hibiscus District was designed as an immersive social experience driven by bold visual storytelling. Its distinctive aesthetic, intuitive navigation and consistent design create a premium identity.",
                // Case study: lib/content/projects.ts (the link appears once a study exists).
                href: caseStudyHref("hibiscus-district"),
                visual: {
                    kind: "phones",
                    back: null,
                    front: null,
                    // 2× exports of the design's two phones, cropped to the card.
                    renders: {
                        back: { src: "/img/projects/hibiscus-district/highlight-back.webp", alt: "", width: 980, height: 1013 },
                        front: { src: "/img/projects/hibiscus-district/highlight-front.webp", alt: "", width: 789, height: 871 },
                    },
                },
            },
            {
                id: "flexworx",
                name: "Flexworx",
                heading: ["Every space tells", "a Story."],
                description:
                    "**Flexworx** website brings managed workspaces, fit-out services and facilities support into a cohesive digital experience.\nImmersive imagery, clear service pathways and consistent enquiry touchpoints communicate the brand’s approach while helping businesses explore their workspace requirements.",
                descriptionWidth: 43,
                href: caseStudyHref("flexworx"),
                // Full-bleed warm office workstation, zoomed (~1423×801 in the
                // 1180×670 frame) and softly blurred as in the Figma card.
                visual: {
                    kind: "art",
                    fit: "full",
                    fade: 100,
                    art: {
                        motif: "chevron",
                        tone: "teal",
                        scale: 1.206,
                        unoptimized: true,
                        image: { src: "/img/projects/flexworx/highlight-art.webp", alt: "", width: 1770, height: 1005 },
                    },
                },
            },
            {
                id: "tata-tiscon",
                name: "Tata Tiscon",
                heading: ["When the Rebars", "sets the bar."],
                description:
                    "The **Tata Tiscon** website brings product education, brand credibility and purchase pathways into one experience. Clear content hierarchy and practical service touchpoints connect the promise of stronger homes with the decisions involved in building them.",
                href: caseStudyHref("tata-tiscon"),
                // The Results section's own Central Vista chamber photo
                // (clean, un-vignetted — see ProjectResults' "wide"
                // presentation), flipped 180° and full-bleed, as the design
                // has it here; its own wider, more gradual fade never fully
                // clears on the right.
                //
                // The only slide here NOT marked `unoptimized`, and the reason
                // is the source: it is the case study's 2760×1406 lossless PNG,
                // 9.0 MB, shared rather than exported again. The case study has
                // always sent it through the optimizer; this slide did not, so
                // the home page was serving all 9.0 MB raw — on its own more
                // than the four PNG slides that were just converted, and more
                // than the rest of the page's images put together. The reason
                // the others stay unoptimized (keeping marble and photo grain
                // out of a second lossy pass) does not apply here either: this
                // copy is rotated 180°, decorative, `aria-hidden`, and sits
                // under a gradient that covers its first 30% outright.
                visual: {
                    kind: "art",
                    fit: "full",
                    fade: 100,
                    art: { motif: "rings", tone: "amber", rotate: 180, image: { src: "/img/projects/tata-tiscon/results-chamber.png", alt: "", width: 2760, height: 1406 } },
                },
            },
            {
                id: "urban-guest",
                name: "Urban Guest",
                heading: ["Home afar."],
                description:
                    "**Urban Guest** brings accommodation discovery and bed selection into a clear visual experience. Consistent property cards, practical browsing categories and a graphical room view help visitors explore monthly stays and understand their choices before proceeding towards a reservation.",
                descriptionWidth: 43,
                href: caseStudyHref("urban-guest"),
                // Full-bleed sunlit twin bedroom, zoomed (~1347×758, +84px X in
                // the 1180×670 frame) and softly blurred as in the Figma card.
                visual: {
                    kind: "art",
                    fit: "full",
                    fade: 100,
                    art: {
                        motif: "loop",
                        tone: "amber",
                        scale: 1.145,
                        offsetX: 7.12,
                        unoptimized: true,
                        image: { src: "/img/projects/urban-guest/highlight-art.webp", alt: "", width: 1770, height: 1005 },
                    },
                },
            },
            {
                id: "gridline-film-festival",
                name: "Gridline Film Festival",
                heading: ["Where Indie films", "come Home."],
                description:
                    "**GridLine Film Festival** brings independent films, film makers and audiences together under a shared identity. The project centres on festival branding, social creatives and digital promotion that introduce the inaugural edition, communicate its programme and guide interest towards delegate registration.",
                descriptionWidth: 43,
                href: caseStudyHref("gridline-film-festival"),
                // Full-bleed golden cinema seats (`1770×1005` at 1.5× density;
                // rendered unzoomed so the sharp foreground seats stay crisp).
                visual: {
                    kind: "art",
                    fit: "full",
                    fade: 100,
                    art: {
                        motif: "rings",
                        tone: "blue",
                        unoptimized: true,
                        image: { src: "/img/projects/gridline-film-festival/highlight-art.webp", alt: "", width: 1770, height: 1005 },
                    },
                },
            },
            {
                id: "emf-tiles",
                name: "EMF Tiles",
                heading: ["Marbles that", "gives your home", "‘the character’."],
                description:
                    "**EMF Tiles** brings marble, granite, tiles and surface services into a refined digital catalogue. Material imagery, clear product information and visible enquiry routes connect the brand’s craftsmanship narrative with the practical decisions involved in choosing a surface.",
                descriptionWidth: 43,
                href: caseStudyHref("emf-tiles"),
                // Full-bleed travertine kitchen island (`1770×1005` unoptimized
                // PNG rendered 1:1 without scaling so fine marble grain stays crisp).
                visual: {
                    kind: "art",
                    fit: "full",
                    fade: 100,
                    art: {
                        motif: "chevron",
                        tone: "amber",
                        unoptimized: true,
                        image: { src: "/img/projects/emf-tiles/highlight-art.webp", alt: "", width: 1770, height: 1005 },
                    },
                },
            },
            {
                id: "the-qa",
                name: "The QA",
                heading: ["Creativity takes", "centre stage."],
                description:
                    "Quatred Arts website delights design lovers with thoughtful UI/UX, effortless navigation and playful micro-interactions. Each page brings its own character, making every scroll a fresh, engaging discovery.",
                href: caseStudyHref("the-qa"),
                // The client's own 2× export of the whole card (2360×1340):
                // spans the card edge to edge, so `fit: "full"` skips the
                // usual right ~75% crop other art slides use.
                visual: {
                    kind: "art",
                    fit: "full",
                    art: { motif: "pinwheel", tone: "pink", unoptimized: true, image: { src: "/img/projects/the-qa/highlight.webp", alt: "", width: 2360, height: 1340 } },
                },
            },
        ] as HighlightSlide[],
    },

    // Section 4 ("Process").
    process: {
        eyebrow: "Process",
        title: "Every Move.",
        accent: "Matters.",
        // "**…** emphasis" (orange)
        intro: "The design process began with research and exploration, **turning insights into clear ideas**. Through sketching, prototyping and careful iteration, **each detail evolved into a cohesive user experience**.",
        steps: [
            {
                id: "diagnose",
                title: "Diagnose",
                text: "Begin with an honest, unfiltered diagnosis of where the challenge truly lies.",
                art: { motif: "rings", tone: "blue", image: processArt("diagnose"), particles: processParticles("diagnose", "scan") },
            },
            {
                id: "design",
                title: "Design",
                text: "Co-create an ambitious transformation architecture grounded in actual capability.",
                art: { motif: "pinwheel", tone: "amber", image: processArt("design"), particles: processParticles("design", "pinwheel") },
            },
            {
                id: "deliver",
                title: "Deliver",
                text: "Stay engaged through implementation, including its most demanding moments.",
                art: { motif: "chevron", tone: "teal", image: processArt("deliver"), particles: processParticles("deliver", "drive") },
            },
            {
                id: "sustain",
                title: "Sustain",
                text: "Develop the independence to sustain and evolve what has been built.",
                art: { motif: "loop", tone: "violet", image: processArt("sustain"), particles: processParticles("sustain", "breathe") },
            },
        ] as ProcessStep[],
    },

    cta: {
        title: "Let’s make it",
        accent: "feel effortless.",
        lead: "Have a product, a brand or an idea that deserves more care? Tell me about it.",
        label: "Hire Me",
    },
}
