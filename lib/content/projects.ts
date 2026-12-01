import { WEBSITE_PROJECT } from "@/routes/WebsiteRoute"
import type { ImageAsset } from "./designer"

// Project case studies (Figma "PROJECT — Case study template"). One entry per
// project; a project with a `caseStudy` gets a page at
// /designer/work/<slug> (see routes/WebsiteRoute.ts → WEBSITE_PROJECT), the
// rest only appear as the "Next project" teaser until their study exists.
//
// Emphasis: in strings marked "**…** emphasis", wrap the bright words in
// double asterisks (see Emphasis.tsx).
//
// Images: /public/img/projects/<slug>/. The Hibiscus District images are 2×
// crops from the design export; the Flexworx ones are 1× crops from its
// export (the only copy shared so far) — TODO(content): originals at 2×.
// TODO(content): swap in the original files, and send the three key screens
// the design scrolls past (Grove/Channels, Loops/Reel, Comments &
// Description) — they render as drawn phones until then.
//
// TODO(content): some copy in the template is still the template's own
// guidance ("Summarise how you learned…", "Lead with the full flow…",
// "Close with honesty…") — it's shown as designed until the client writes it.

// `live` paints the value green with the breathing dot ("Live •").
export type ProjectFact = { label: string; value: string; live?: boolean }

export type Problem = { title: string; text: string }

export type Finding = { value: string; label: string }

export type KeyScreen = { title: string; image: ImageAsset | null }

// One feature row: a copy card beside a visual card. `side` says where the
// visual sits on desktop.
export type Feature = {
    id: string
    eyebrow: string
    title: string
    paragraphs: string[]
    side: "left" | "right"
    visual:
        | { kind: "image"; image: ImageAsset; tone: "dark" | "light" }
        // The "Countdown" card: a photo with a live membership countdown on top.
        | { kind: "countdown"; image: ImageAsset; avatar: ImageAsset; days: number; label: string }
}

// The two-tone headings of a study (overview title, results title) take the
// project's own colour: amber for Hibiscus District, green for Flexworx.
export type StudyPalette = "amber" | "green"

// What sits under the "Key screens" header: a sideways rail of phone screens
// (an app), or one laptop holding the live website (a site).
export type Showcase = { kind: "rail"; items: KeyScreen[] } | { kind: "laptop"; image: ImageAsset }

export type CaseStudy = {
    // Local nav title when it differs from the name ("Flexworx Website Re-design").
    navTitle?: string
    palette?: StudyPalette
    // A line break ("\n") starts a new line, as in the design.
    summary: string
    facts: ProjectFact[]
    overview: { eyebrow: string; title: string[]; paragraphs: string[] }
    challenge: { eyebrow: string; title: string; lead: string; problems: Problem[] }
    research: {
        eyebrow: string
        title: string
        lead: string
        findings: Finding[]
        // `align: "end"` sets the source flush right under a full-width quote.
        quote: { text: string; source: string; align?: "start" | "end" }
    }
    screens: {
        eyebrow: string
        // "live" = the green "Live Website" eyebrow.
        eyebrowTone?: "live"
        title: string
        lead?: string
        showcase: Showcase
        features: Feature[]
    }
    results: { eyebrow: string; title: string; image: ImageAsset }
    // "**…** emphasis", one string per paragraph.
    reflection: { eyebrow: string; title: string; paragraphs: string[] }
}

export type Project = {
    slug: string
    name: string
    // Short "platform · type" line (the next-project card).
    tag: string
    // Artwork for the next-project card (fades in from the left).
    art: ImageAsset | null
    caseStudy?: CaseStudy
}

const img = (slug: string, file: string, width: number, height: number, alt = ""): ImageAsset => ({
    src: `/img/projects/${slug}/${file}`,
    alt,
    width,
    height,
})

const HIBISCUS = "hibiscus-district"
const FLEXWORX = "flexworx"

export const PROJECTS: Project[] = [
    {
        slug: HIBISCUS,
        name: "Hibiscus District",
        tag: "Mobile · Social",
        art: null,
        caseStudy: {
            summary:
                "Hibiscus District was designed as an immersive social experience driven by bold visual storytelling. Its distinctive aesthetic, intuitive navigation and consistent design create a premium identity.",
            facts: [
                { label: "Role", value: "UI/UX Design Lead" },
                { label: "Timeline", value: "03 weeks" },
                { label: "Design Category", value: "Mobile Application" },
                { label: "Required For", value: "MVP Launch" },
                { label: "Status", value: "Under Process" },
            ],
            overview: {
                eyebrow: "Overview",
                title: ["A social", "implication with a", "time limit."],
                // "**…** emphasis"
                paragraphs: [
                    "A dedicated **digital space for young people around the world** to connect, create, discover and participate.",
                    "Users can share and discover content, **join communities, connect privately, create across formats** and build their presence within the District.",
                    "What sets Hibiscus District apart is its **finite membership model**. Users can **join from the age of 18** and remain on the platform only **until they turn 30**.",
                ],
            },
            challenge: {
                eyebrow: "The challenge",
                title: "What stood in the way.",
                lead: "A Design problem that is quite harder to solve than it actually looks.",
                problems: [
                    {
                        title: "The Time Limit",
                        text: "How the time limit feature can be implemented into the application seamlessly without overwhelming the user?",
                    },
                    {
                        title: "Combined Interfaces",
                        text: "The important features of the current social media market requires a lot more than just doom scrolling such as Channels & Clans.",
                    },
                    {
                        title: "The Rolling Crowd",
                        text: "Hooking the users into the app and bringing new users into app so that the inflow and the outflow remains constant.",
                    },
                ],
            },
            research: {
                eyebrow: "Research",
                title: "What the evidence said.",
                lead: "Summarise how you learned: interviews, audits, analytics, competitor reviews.",
                findings: [
                    { value: "12", label: "Interviews and usability sessions" },
                    { value: "30%", label: "Of users hit the core problem" },
                    { value: "05", label: "Competitor products audited" },
                ],
                quote: {
                    text: "The fact that this app has a time limit till the age of 29, every young user will have the privacy they are searching for in the current social media apps.",
                    source: "Priyanka Roy, Literature Student · Usability session 03",
                },
            },
            screens: {
                eyebrow: "Key screens",
                title: "Every screen, considered.",
                lead: "Lead with the full flow, then zoom in on the two or three moments that carry the idea.",
                showcase: {
                    kind: "rail",
                    items: [
                        { title: "Home - Moments & Contri", image: img(HIBISCUS, "screen-1.webp", 561, 1172, "Hibiscus District home screen with moments and contributions") },
                        { title: "Home - Post Preview", image: img(HIBISCUS, "screen-2.webp", 561, 1172, "A post preview on the Hibiscus District home feed") },
                        { title: "Clan Home", image: img(HIBISCUS, "screen-3.webp", 561, 1172, "A clan's home feed with posts from its members") },
                        { title: "Profile/Space", image: img(HIBISCUS, "screen-4.webp", 561, 1172, "A member's Space: badges, stats, life span and contributions") },
                        { title: "Grove/Channels", image: null },
                        { title: "Loops/Reel", image: null },
                        { title: "Comments & Description - Loop Expand", image: null },
                    ],
                },
                features: [
                    {
                        id: "countdown",
                        eyebrow: "Feature one",
                        title: "The Countdown",
                        paragraphs: [
                            "Users can join at 18 and remain on the platform for up to 12 years, as long as they are 29 or under.",
                            "Once users reach the platform’s age limit, their account is archived. They can no longer engage on the platform, but their profile and previously created content remain accessible in the archive.",
                        ],
                        side: "right",
                        visual: {
                            kind: "countdown",
                            image: img(HIBISCUS, "countdown.webp", 1156, 1117, "A member holding their phone, the membership countdown floating over it"),
                            avatar: img(HIBISCUS, "countdown-avatar.webp", 138, 138),
                            // 7 years of membership left, as on the design's widget.
                            days: 2557,
                            label: "Membership left",
                        },
                    },
                    {
                        id: "loopin-area",
                        eyebrow: "Feature two",
                        title: "Loopin’ Area",
                        paragraphs: ["Instagram’s reel area has shrunken to very limit area on the left central part of the screen."],
                        side: "left",
                        visual: {
                            kind: "image",
                            image: img(HIBISCUS, "loop-area.webp", 1156, 1117, "The Loops screen with its full-height viewing area outlined"),
                            tone: "light",
                        },
                    },
                ],
            },
            results: {
                eyebrow: "Results",
                title: "The difference it made.",
                image: img(HIBISCUS, "results.webp", 2560, 1154, "A wall of member portraits from Hibiscus District"),
            },
            reflection: {
                eyebrow: "Reflection",
                title: "What I learned.",
                // "**…** emphasis"
                paragraphs: [
                    "Close with honesty. **What would you do differently**, what surprised you, and **what carried forward into the next project**. This is the part people remember.",
                ],
            },
        },
    },
    {
        slug: FLEXWORX,
        name: "Flexworx",
        tag: "Web · Website",
        // The workstation from the live site, with the card's 300px fade baked in (like The QA's).
        art: img(FLEXWORX, "next-art.webp", 560, 440),
        caseStudy: {
            navTitle: "Flexworx Website Re-design",
            palette: "green",
            summary:
                "Flexworx’s website brings managed workspaces, fit-out and facilities support into a cohesive digital experience.\nImmersive imagery, clear service pathways and consistent enquiry touchpoints communicate the brand’s approach while helping businesses explore their workspace requirements.",
            facts: [
                { label: "Role", value: "UI/UX Design Lead" },
                { label: "Timeline", value: "04 months 15 days" },
                { label: "Design Category", value: "Website Design" },
                { label: "Required For", value: "Website Upgrade" },
                { label: "Status", value: "Live", live: true },
            ],
            overview: {
                eyebrow: "Overview",
                title: ["Every", "space tells", "a story."],
                paragraphs: [
                    "Flexworx supports businesses through workspace leasing, office design and ongoing operations. Its website needs to communicate both the quality of the spaces and the practical support behind them.",
                    "The experience brings these services together through a visual introduction, dedicated service pages, location information and enquiry forms. Visitors can explore the offering before sharing their business requirements.",
                    "The central design idea is to balance atmosphere with clarity: communicate how a Flexworx workspace could feel, explain what the business provides, and make the next conversation easy to begin.",
                ],
            },
            challenge: {
                eyebrow: "The Challenge",
                title: "What stood in the way.",
                lead: "A Design problem that is quite harder to solve than it actually looks.",
                problems: [
                    {
                        title: "Service Clarity",
                        text: "Bring tenancy management, fit-out services and facilities operations into a clear structure, helping visitors understand each offering and identify the support their business needs without navigating unnecessary layers of information.",
                    },
                    {
                        title: "Premium Experience",
                        text: "Translate the comfort of Flexworx’s workspaces into a distinctive digital experience, balancing immersive imagery with clear content so visual appeal supports practical business decisions throughout the browsing journey.",
                    },
                    {
                        title: "Enquiry Journey",
                        text: "Create a consistent route from service discovery to enquiry, helping visitors share their requirements through familiar contact points while collecting useful context about their organisation, preferred service and office location.",
                    },
                ],
            },
            research: {
                eyebrow: "Research",
                title: "What the evidence said.",
                lead: "Interviews, audits, analytics, competitor reviews.",
                findings: [
                    { value: "05", label: "Location visits" },
                    { value: "~ 450", label: "Daily leads lost before redesign" },
                    { value: "05", label: "Competitor products audited" },
                ],
                quote: {
                    text: "I was really lost after I had entered the website. I was unclear about the services they provide, how the previous works look…",
                    source: "- Anonymous review",
                    align: "end",
                },
            },
            screens: {
                eyebrow: "Live Website",
                eyebrowTone: "live",
                title: "Go Live!",
                showcase: {
                    kind: "laptop",
                    image: img(FLEXWORX, "live-site.webp", 1172, 759, "The Flexworx home page: “Every Space Tells a Story.” over a bottle-green workstation"),
                },
                features: [
                    {
                        id: "service-toggle",
                        eyebrow: "Feature one",
                        title: "Service Toggle",
                        paragraphs: [
                            "Services are organised into intuitive toggles, allowing visitors to switch between offerings within one section. Each selection reveals relevant imagery, a brief overview and a clear path to further details.",
                        ],
                        side: "right",
                        visual: {
                            kind: "image",
                            image: img(FLEXWORX, "service-toggle.webp", 578, 558, "The services section with the Workspace Leasing toggle selected"),
                            tone: "dark",
                        },
                    },
                    {
                        id: "end-to-end",
                        eyebrow: "Feature two",
                        title: "End-to-End Envisioned",
                        paragraphs: [
                            "A simple carousel explains every stage, from site walks and space customisation to final handover, showing how Flexworx takes care of the entire process.",
                        ],
                        side: "left",
                        visual: {
                            kind: "image",
                            image: img(FLEXWORX, "end-to-end.webp", 578, 558, "The process carousel on its first step, Brief & Site Walk"),
                            tone: "dark",
                        },
                    },
                ],
            },
            results: {
                eyebrow: "Results",
                title: "The experience brought together.",
                image: img(FLEXWORX, "results.webp", 1280, 577, "A visitor working at a round marble table in a sunlit Flexworx space"),
            },
            reflection: {
                eyebrow: "Reflection",
                title: "What I learned.",
                // "**…** emphasis"
                paragraphs: [
                    "Designing for a workspace brand reinforced the **value of balancing atmosphere with practical clarity**. Large visuals can communicate how a space feels, but visitors also need to understand the services, locations and next steps.",
                    "I learned to **connect brand expression with useful content and consistent enquiry points**. In future iterations, **I would test service terminology and form completion with business decision-makers earlier.**",
                ],
            },
        },
    },
    {
        slug: "the-qa",
        name: "The QA",
        tag: "Web · Website",
        art: img("the-qa", "next-art.webp", 1118, 877),
    },
]

export const getProject = (slug: string) => PROJECTS.find((project) => project.slug === slug)

// Slugs that have a case study page (generateStaticParams, sitemap).
export const CASE_STUDY_SLUGS = PROJECTS.filter((project) => project.caseStudy).map((project) => project.slug)

// Link to a project's case study, or undefined while it has none — the home
// gallery's "View Project" then reads "coming soon" instead of a dead link.
export const caseStudyHref = (slug: string) => (CASE_STUDY_SLUGS.includes(slug) ? WEBSITE_PROJECT(slug) : undefined)

// The project after this one (wrapping round), for the closing card.
export const getNextProject = (slug: string) => {
    const index = PROJECTS.findIndex((project) => project.slug === slug)
    if (index === -1 || PROJECTS.length < 2) return undefined
    return PROJECTS[(index + 1) % PROJECTS.length]
}
