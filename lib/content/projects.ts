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
// crops from the design export.
// TODO(content): swap in the original files, and send the three key screens
// the design scrolls past (Grove/Channels, Loops/Reel, Comments &
// Description) — they render as drawn phones until then.
//
// TODO(content): some copy in the template is still the template's own
// guidance ("Summarise how you learned…", "Lead with the full flow…",
// "Close with honesty…") — it's shown as designed until the client writes it.

export type ProjectFact = { label: string; value: string }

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

export type CaseStudy = {
    summary: string
    facts: ProjectFact[]
    overview: { eyebrow: string; title: string[]; paragraphs: string[] }
    challenge: { eyebrow: string; title: string; lead: string; problems: Problem[] }
    research: {
        eyebrow: string
        title: string
        lead: string
        findings: Finding[]
        quote: { text: string; source: string }
    }
    screens: { eyebrow: string; title: string; lead: string; items: KeyScreen[]; features: Feature[] }
    results: { eyebrow: string; title: string; image: ImageAsset }
    reflection: { eyebrow: string; title: string; text: string }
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
                items: [
                    { title: "Home - Moments & Contri", image: img(HIBISCUS, "screen-1.webp", 561, 1172, "Hibiscus District home screen with moments and contributions") },
                    { title: "Home - Post Preview", image: img(HIBISCUS, "screen-2.webp", 561, 1172, "A post preview on the Hibiscus District home feed") },
                    { title: "Clan Home", image: img(HIBISCUS, "screen-3.webp", 561, 1172, "A clan's home feed with posts from its members") },
                    { title: "Profile/Space", image: img(HIBISCUS, "screen-4.webp", 561, 1172, "A member's Space: badges, stats, life span and contributions") },
                    { title: "Grove/Channels", image: null },
                    { title: "Loops/Reel", image: null },
                    { title: "Comments & Description - Loop Expand", image: null },
                ],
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
                text: "Close with honesty. **What would you do differently**, what surprised you, and **what carried forward into the next project**. This is the part people remember.",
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

// The project after this one (wrapping round), for the closing card.
export const getNextProject = (slug: string) => {
    const index = PROJECTS.findIndex((project) => project.slug === slug)
    if (index === -1 || PROJECTS.length < 2) return undefined
    return PROJECTS[(index + 1) % PROJECTS.length]
}
