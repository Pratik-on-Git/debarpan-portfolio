import { WEBSITE_PROJECT } from "@/routes/WebsiteRoute"
import type { ImageAsset } from "./designer"

// Project case studies (Figma "PROJECT — Case study template"). One entry per
// project; a project with a `caseStudy` gets a page at
// /works/<slug> (see routes/WebsiteRoute.ts → WEBSITE_PROJECT), the
// rest only appear as the "Next project" teaser until their study exists.
//
// Emphasis: in strings marked "**…** emphasis", wrap the bright words in
// double asterisks (see Emphasis.tsx).
//
// Images: /public/img/projects/<slug>/. The Hibiscus District images are 2×
// crops from the design export; the Flexworx and Tata Tiscon ones are 1×
// crops from their exports (the only copies shared so far) —
// TODO(content): originals at 2×.
// TODO(content): swap in the original files. The key-screen rail uses the
// client's transparent device renders (some at 1× — see the rail).
//
// TODO(content): some copy in the template is still the template's own
// guidance ("Summarise how you learned…", "Lead with the full flow…",
// "Close with honesty…") — it's shown as designed until the client writes it.

// `tone` colours a status: "live" is green with the breathing dot
// ("Live •"), "hold" is the design's red (Urban Guest's "Under development").
export type ProjectFact = { label: string; value: string; tone?: "live" | "hold" }

export type Problem = { title: string; text: string }

export type Finding = { value: string; label: string }

// One key screen of the rail. Clicking a screen that has an image opens its
// detail panel (Figma "HOME"): the whole screen, `detail.title` and `text`,
// and two more copies of the screen, each with one note laid over the part
// it explains. Notes are in design px of the 322.33 × 667 phone render;
// `label` takes "\n" line breaks. `detail.image` lets a screen open another
// screen's image in its popup (both Home screens open the Home detail frame).
export type ScreenNote = { label: string; x: number; y: number; width: number; height: number }
export type ClanAccount = { name: string; subtitle: string; avatar: ImageAsset; selected?: boolean }
export type ClanSheetAnnotation = { caption: string; accounts: ClanAccount[]; footerLabel: string }
export type HatchedAreaAnnotation = {
    label: string
    x: number
    y: number
    width: number
    height: number
    radius: number
    labelTop: number
}
export type PostCardAnnotation = {
    author: string
    time: string
    avatar: ImageAsset
    caption: string
    hashtags: string[]
    image: ImageAsset
    stats: { stars: string; dislikes: string; comments: string; shares: string }
}
export type ScreenDetail = {
    title: string
    text: string
    image?: ImageAsset
    notes?: ScreenNote[]
    clanSheet?: ClanSheetAnnotation
    middleImage?: ImageAsset
    connector?: boolean
    areaOverlay?: HatchedAreaAnnotation
    postCard?: PostCardAnnotation
}
export type KeyScreen = { title: string; image: ImageAsset | null; detail?: ScreenDetail }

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
        // The room view (Urban Guest's "A Stay That Fits"): the beds picture
        // on white, with a live status pill that follows the chosen bed.
        // `top` is where the picture sits in the 580 × 560 card; each bed's
        // `x`/`width` is its span in the picture, all in design px.
        | { kind: "beds"; image: ImageAsset; top: number; beds: RoomBed[] }
        // A screen with an area of it marked out (Hibiscus District's "Loopin'
        // Area"): the phone picture placed at `at` on the light card, under
        // the design's dashed, hatched selection drawn in code. All in
        // design px of the 580 × 560 card; the area may run off its bottom.
        | { kind: "area"; image: ImageAsset; at: { x: number; y: number }; area: { x: number; y: number; width: number; height: number; radius: number } }
        // The browsing shortcuts (Urban Guest's "User Analysed Features"):
        // the design's three white rows, which run off the card's right edge,
        // made live. `motion` names each icon's own little move.
        | { kind: "shortcuts"; label: string; cta: string; items: Shortcut[] }
        // The service toggle (Flexworx's "Service Toggle"): the design's
        // browser mock-up — a warm office photo with a cream pill switcher
        // over it — made live. Picking a service glides the switcher's dark
        // capsule and swaps the headline + overview laid over the photo.
        // `image` is the sharp photo inside the frame, `glow` the pre-blurred
        // copy that bleeds warm light around it. Only Workspace Leasing's copy
        // is the client's; the other two overviews are placeholders and every
        // service shares the one photo (TODO(content): per-service imagery and
        // the client's own copy).
        | { kind: "services"; image: ImageAsset; glow: ImageAsset; services: Service[] }
        // The process carousel (Flexworx's "End-to-End Envisioned"): the
        // design's white step card — a photo bleeding off the left, a "Step
        // 0X" pill, a title and a blurb — made live, with an orange circular
        // "next" control that advances (wrapping) through the stages. `image`
        // is the one site-walk photo, shared by every step for now. Only Step
        // 01 is the client's copy; the rest are placeholders (TODO(content):
        // per-step imagery and the client's own copy).
        | { kind: "process"; image: ImageAsset; steps: ProcessStep[] }
}

export type Shortcut = { id: string; label: string; icon: ImageAsset; motion: "spin" | "bob" | "turn" }

// One service behind a tab of the service toggle: the short `tab` label on
// the pill, the big `title` laid over the photo, and a one-line `overview`.
export type Service = { id: string; tab: string; title: string; overview: string }

// One stage of the process carousel. The "Step 0X" number is the position,
// so it isn't stored — only the orange `title` and the `text` under it.
export type ProcessStep = { id: string; title: string; text: string }

// One photo of a results wall (ResultsWall.tsx): the Figma square's top-left
// corner in the 1280 × 577 frame (tiles run off every edge) and its black
// frame's width — the two middle tiles have 8px, the rest 5px. `image` is
// only the part of the photo inside the frame.
export type WallTile = { image: ImageAsset; x: number; y: number; border: number }

export type RoomBed = { id: string; status: "available" | "occupied"; x: number; width: number }

// The two-tone headings of a study (overview title, results title) take the
// project's own colour: amber for Hibiscus District, green for Flexworx;
// ember (Tata Tiscon) keeps amber's overview and glows orange in Results.
// blue (Gridline Film Festival) runs pale lavender → festival blue.
export type StudyPalette = "amber" | "green" | "ember" | "blue"

// One page behind a tab of the `tabs` showcase. `image` is null while that
// page's screenshot is still missing — the panel then says so rather than
// showing an empty frame. `page` names a page rebuilt in markup
// (project/urban-guest/*); it takes the image's place, which stays as the
// record of what it was built from.
export type CodedPage = "urban-guest-home" | "urban-guest-air-beds" | "urban-guest-air-bed-info"
export type ScreenTab = { id: string; label: string; image: ImageAsset | null; page?: CodedPage }

// What sits under the "Key screens" header: a sideways rail of phone screens
// (an app), one laptop holding the live website (a site), or a row of pill
// tabs over a full-page screenshot (Urban Guest, whose design walks through
// three pages of the same site).
// `page` on a laptop names a page rebuilt in markup (project/flexworx/*),
// shown in the screenshot's place; the image stays as the record of what it
// was built from, and its alt labels the coded screen.
export type LaptopPage = "flexworx-home" | "tata-tiscon-home"
// `posts` (a social campaign — Gridline Film Festival): the campaign's feed
// posts in a row, the current one inside a phone showing the account's feed
// (`account`), its neighbours peeking in on either side. The list order is
// the carousel's; it opens on `start`.
export type PostAccount = { name: string; avatar: string; posted: string }
export type Showcase =
    | { kind: "rail"; items: KeyScreen[] }
    | { kind: "posts"; account: PostAccount; items: ImageAsset[]; start?: number }
    | { kind: "laptop"; image: ImageAsset; page?: LaptopPage }
    | { kind: "tabs"; tabs: ScreenTab[] }

export type CaseStudy = {
    // Local nav title when it differs from the name ("Flexworx Website Re-design").
    navTitle?: string
    palette?: StudyPalette
    // A line break ("\n") starts a new line, as in the design.
    summary: string
    facts: ProjectFact[]
    // `tracking: "normal"` = paragraphs without the usual −0.02em (Tata Tiscon's design).
    overview: { eyebrow: string; title: string[]; paragraphs: string[]; tracking?: "normal" }
    // Optional "Campaign Details" table between Overview and Key screens
    // (Gridline Film Festival): a label on the left, its value on the right.
    details?: { eyebrow: string; title: string; rows: { label: string; value: string }[] }
    challenge: { eyebrow: string; title: string; lead: string; problems: Problem[] }
    research: {
        eyebrow: string
        title: string
        lead: string
        findings: Finding[]
        // `align: "end"` sets the source flush right under a full-width quote.
        // `lang` marks a quote that isn't English (Tata Tiscon's is Hindi);
        // `translation` is a smaller line under it (its transliteration).
        quote: { text: string; source: string; align?: "start" | "end"; lang?: string; translation?: string }
    }
    screens: {
        eyebrow: string
        // "live" = the green "Live Website" eyebrow.
        eyebrowTone?: "live"
        title: string
        // "{site}" in the lead becomes a link to `site` (the live website).
        lead?: string
        site?: { name: string; href: string }
        showcase: Showcase
        features: Feature[]
    }
    // `wall` (Hibiscus District) rebuilds the results picture as live tiles
    // that zoom with the scroll; `image` then stays as the export it was
    // built from, and its alt text names the wall.
    results: { eyebrow: string; title: string; image: ImageAsset; wall?: WallTile[]; presentation?: "vignette" | "wide" }
    // "**…** emphasis", one string per paragraph.
    reflection: { eyebrow: string; title: string; paragraphs: string[] }
}

// The Works page's filters (its local nav), in the design's order. A
// category with no projects yet shows "coming soon" rather than vanishing.
export const WORK_CATEGORIES = [
    { id: "website", label: "Website Design" },
    { id: "mobile", label: "Mobile Application" },
    { id: "campaigns", label: "Digital Campaigns" },
] as const

export type WorkCategory = (typeof WORK_CATEGORIES)[number]["id"]

export type Project = {
    slug: string
    name: string
    // Short "platform · type" line (the next-project card).
    tag: string
    // Which Works filter lists it; `alsoIn` lists it under more filters
    // (Hibiscus District is an app, but is shown with the websites too).
    category: WorkCategory
    alsoIn?: WorkCategory[]
    // One paragraph for its row on the Works page (Figma "WORK" frame).
    blurb?: string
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

const HIBISCUS_HOME_IMAGE = img(HIBISCUS, "screen-home.webp", 421, 871, "Hibiscus District home screen with moments and contributions")

// From the Figma "HOME" detail frame; shared by both Home screens on the rail.
const HIBISCUS_HOME_DETAIL: ScreenDetail = {
    title: "Home",
    text: "The home screen combines Moments, notifications, a contribution prompt and a visual feed. Ghost icons identify archived members, while countdown badges show when active accounts are approaching archival.",
    image: HIBISCUS_HOME_IMAGE,
    notes: [
        { label: "Post your ‘Moments’ here", x: 13, y: 101, width: 297, height: 106 },
        { label: "Your posts appear here,\non the feed.", x: 13, y: 279, width: 297, height: 354 },
    ],
}

const HIBISCUS_LOOP_IMAGE = img(HIBISCUS, "screen-loop.webp", 281, 587, "A full-screen loop of a phone grip, with reactions and a follow button")
const HIBISCUS_COMMENTS_IMAGE = img(HIBISCUS, "screen-comments.webp", 281, 580, "A loop expanded to its description and comments")

// From the Figma "LOOPS" detail frame; shared by Loops and Loop Expand on the rail.
const HIBISCUS_LOOPS_DETAIL: ScreenDetail = {
    title: "Loops — Short-Form Content",
    text: "Loops prioritises an expanded media area, supported by compact creator information, horizontal response controls and a floating navigation dock. Users can follow creators, respond to content and access other destinations from the viewing screen.",
    image: HIBISCUS_LOOP_IMAGE,
    middleImage: HIBISCUS_COMMENTS_IMAGE,
    connector: true,
    areaOverlay: {
        label: "More space for\nlovely content.",
        x: 13,
        y: 69.23,
        width: 296,
        height: 458.52,
        radius: 6.52,
        labelTop: 188.77,
    },
}

const HIBISCUS_GROVE_IMAGE = img(HIBISCUS, "screen-grove.webp", 281, 581, "The Grove: featured clans and the member's own clans")
const HIBISCUS_CLAN_IMAGE = img(HIBISCUS, "screen-clan.webp", 281, 587, "A clan's home feed with posts from its members")

// From the Figma "GROVE" detail frame; shared by Clan Home and Grove/Channels on the rail.
const HIBISCUS_GROVE_DETAIL: ScreenDetail = {
    title: "Grove — Clan Discovery",
    text: "Grove separates featured communities from existing memberships through visual clan cards and clearly labelled sections. Membership rows pair identities with clan handles, while search, “See all” and “Join another clan” support exploration.",
    image: HIBISCUS_GROVE_IMAGE,
    middleImage: HIBISCUS_CLAN_IMAGE,
    postCard: {
        author: "palma_aaa",
        time: "9h",
        avatar: img(HIBISCUS, "grove-avatar-palma.webp", 78, 79),
        caption: "Chasing the horizon like gravity forgot my name.",
        hashtags: ["#digitalart", "#artistsociety", "#passion"],
        image: img(HIBISCUS, "grove-post-meadow.webp", 273, 154),
        stats: { stars: "16", dislikes: "0", comments: "3,675", shares: "204" },
    },
}

// The Results wall's photos, cropped out of their exported tiles (~1.55×,
// TODO(content): originals), in the Figma's positions, row by row. The
// exports had the tile's rounded corners baked in (black); the `-full` files
// have them repainted from the photo, so the tile's corner radius decides the shape.
const wallTile = (file: string, width: number, height: number, x: number, y: number, border = 5.04): WallTile => ({
    image: img(HIBISCUS, `wall/${file}-full.webp`, width, height),
    x,
    y,
    border,
})
const HIBISCUS_WALL: WallTile[] = [
    wallTile("suit", 452, 173, -12.99, -199.04),
    wallTile("skin", 470, 173, 317.29, -199.04),
    wallTile("hydrant", 470, 173, 647.56, -199.1),
    wallTile("plaid", 452, 173, 977.84, -199.1),
    wallTile("lenses", 453, 472, -12.99, 131.24),
    wallTile("beanie", 471, 471, 317.29, 131.24, 8),
    wallTile("pout", 471, 471, 647.56, 131.24, 8),
    wallTile("shirt", 458, 472, 974.84, 131.24),
    wallTile("denim", 451, 173, -12.99, 461.52),
    wallTile("curls", 471, 173, 317.17, 461.52, 8),
    wallTile("frames", 470, 173, 647.56, 461.58),
    wallTile("cap", 458, 173, 974.23, 461.52),
]
const FLEXWORX = "flexworx"
const TATA_TISCON = "tata-tiscon"
const URBAN_GUEST = "urban-guest"
const GRIDLINE = "gridline-film-festival"

export const PROJECTS: Project[] = [
    {
        slug: HIBISCUS,
        name: "Hibiscus District",
        tag: "Mobile · Social",
        category: "mobile",
        alsoIn: ["website"],
        blurb: "Hibiscus District was designed as an immersive social experience driven by bold visual storytelling. Its distinctive aesthetic, intuitive navigation and consistent design create a premium identity.",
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
                lead: "Interviews, audits, analytics, competitor reviews.",
                findings: [
                    { value: "12", label: "Interviews and usability sessions" },
                    { value: "30%", label: "Of users hit the core problem" },
                    { value: "05", label: "Competitor products audited" },
                ],
                quote: {
                    text: "The fact that this app has a time limit till the age of 29, every young user will have the privacy they are searching for in the current social media apps.",
                    source: "Priyanka Roy, Literature Student · Usability Session 03",
                    align: "end",
                },
            },
            screens: {
                eyebrow: "Key screens",
                title: "Every screen, considered.",
                // "**…**" is the orange phrase in the design.
                lead: "The design that is **believable!**",
                showcase: {
                    kind: "rail",
                    items: [
                        // The client's device renders, transparent round the phone so they sit on
                        // either theme (the old screen-1…4 crops had the export's black baked into the corners).
                        // TODO(content): the clan, grove, loop and comments screens came at 1× (281px) —
                        // 2× copies would match the others.
                        {
                            title: "Home - Moments & Contri",
                            image: HIBISCUS_HOME_IMAGE,
                            detail: HIBISCUS_HOME_DETAIL,
                        },
                        {
                            title: "Home - Post Preview",
                            image: img(HIBISCUS, "screen-post.webp", 421, 870, "A post preview on the Hibiscus District home feed"),
                            detail: HIBISCUS_HOME_DETAIL,
                        },
                        {
                            title: "Clan Home",
                            image: HIBISCUS_CLAN_IMAGE,
                            detail: HIBISCUS_GROVE_DETAIL,
                        },
                        {
                            title: "Profile/Space",
                            image: img(HIBISCUS, "screen-space.webp", 421, 871, "A member's Space: badges, stats, life span and contributions"),
                            // From the Figma "SPACE" detail frame.
                            detail: {
                                title: "Space",
                                text: "Space brings together the member’s identity, badges, clan affiliation, contributions and Housing Level. The membership timeline visualises their time within the District, while content tabs and a gallery organise their creative presence.",
                                notes: [{ label: "Shows your\ntime left in the app", x: 13, y: 368, width: 297, height: 86 }],
                                clanSheet: {
                                    caption: "Switch between Creator & Clan Mode.",
                                    accounts: [
                                        {
                                            name: "Debarpan Dey",
                                            subtitle: "Digital Creator",
                                            avatar: img(HIBISCUS, "space-avatar-creator.webp", 27, 27),
                                        },
                                        {
                                            name: "the_road_runna",
                                            subtitle: "@the_artisan",
                                            avatar: img(HIBISCUS, "space-avatar-creator.webp", 27, 27),
                                            selected: true,
                                        },
                                        {
                                            name: "de.barpan_dey",
                                            subtitle: "@musicians’_hideout",
                                            avatar: img(HIBISCUS, "space-avatar-music.webp", 27, 27),
                                        },
                                    ],
                                    footerLabel: "Manage Account Settings",
                                },
                            },
                        },
                        {
                            title: "Grove/Channels",
                            image: HIBISCUS_GROVE_IMAGE,
                            detail: HIBISCUS_GROVE_DETAIL,
                        },
                        {
                            title: "Loops/Reel",
                            image: HIBISCUS_LOOP_IMAGE,
                            detail: HIBISCUS_LOOPS_DETAIL,
                        },
                        {
                            title: "Comments & Description - Loop Expand",
                            image: HIBISCUS_COMMENTS_IMAGE,
                            detail: HIBISCUS_LOOPS_DETAIL,
                        },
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
                            // The clean photo, 1.5× the card; the widget is drawn live on top.
                            image: img(HIBISCUS, "countdown-photo.webp", 870, 840, "A member holding their phone, the membership countdown floating over it"),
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
                        paragraphs: ["A new reel section of the app that allows the user to show their content on a 70% more space than the current social media apps in the market."],
                        side: "left",
                        visual: {
                            kind: "area",
                            // 1× (TODO(content): a 2× export of the phone).
                            image: img(HIBISCUS, "loop-phone.webp", 509, 481, "The Loops screen with its full-height viewing area outlined"),
                            at: { x: 34, y: 79 },
                            area: { x: 70.74, y: 175.83, width: 438.53, height: 679.3, radius: 9.66 },
                        },
                    },
                ],
            },
            results: {
                eyebrow: "Results",
                title: "The difference it made.",
                image: img(HIBISCUS, "results.webp", 2560, 1154, "A wall of member portraits from Hibiscus District"),
                wall: HIBISCUS_WALL,
            },
            reflection: {
                eyebrow: "Reflection",
                title: "What I learned.",
                // "**…** emphasis"
                paragraphs: [
                    "**How a bold concept shapes every interaction.** The time limit required thoughtful decisions around participation, identity and what remains after membership ends.",
                    "Bringing feeds, clans and personal spaces together reinforced the importance of clear hierarchy. **Moving forward, I would prioritise testing how users understand the countdown and archival experience, ensuring the platform’s defining feature feels transparent and considered.**",
                ],
            },
        },
    },
    {
        slug: FLEXWORX,
        name: "Flexworx",
        tag: "Web · Website",
        category: "website",
        blurb: "Flexworx’s website brings managed workspaces, fit-out and facilities support into a cohesive digital experience.",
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
                { label: "Status", value: "Live", tone: "live" },
            ],
            overview: {
                eyebrow: "Overview",
                title: ["Every", "space tells", "a story."],
                // "**…** emphasis"
                paragraphs: [
                    "Flexworx supports businesses through **workspace leasing, office design and ongoing operations**. Its website needs to communicate both the quality of the spaces and the practical support behind them.",
                    "**The experience brings these services together through a visual introduction, dedicated service pages, location information and enquiry forms.** Visitors can explore the offering before sharing their business requirements.",
                    "The central design idea is to balance atmosphere with clarity: **communicate how a Flexworx workspace** could feel, explain what the business provides, and make the next conversation **easy to begin.**",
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
                // "{site}" becomes the link to the live website.
                lead: "Visit the {site} website and give it a look.",
                site: { name: "Flexworx", href: "https://myflexworx.com/" },
                showcase: {
                    kind: "laptop",
                    image: img(FLEXWORX, "live-site.webp", 1172, 759, "The Flexworx home page: “Every Space Tells a Story.” over a bottle-green workstation"),
                    page: "flexworx-home",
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
                            kind: "services",
                            image: img(FLEXWORX, "service-office.webp", 809, 705, "A warm rust-toned office desk with a green stapler, an open notebook and a glowing lamp"),
                            glow: img(FLEXWORX, "service-glow.webp", 870, 840),
                            services: [
                                {
                                    id: "leasing",
                                    tab: "Workspace Leasing",
                                    title: "Workspace Leasing",
                                    overview:
                                        "From fast-growing start-ups to global enterprises, we deliver flexible office spaces with the infrastructure, service, and scalability modern teams require.",
                                },
                                {
                                    id: "custom",
                                    tab: "Custom Office Designs",
                                    title: "Custom Office Designs",
                                    // TODO(content): the client's own copy.
                                    overview:
                                        "Spaces shaped around how your team actually works — layouts, finishes and brand details designed, built and handed over ready to move into.",
                                },
                                {
                                    id: "amenities",
                                    tab: "Office Amenities",
                                    title: "Office Amenities",
                                    // TODO(content): the client's own copy.
                                    overview:
                                        "Meeting rooms, high-speed connectivity, cafés and concierge support, all maintained day to day so your team can focus on the work, not the building.",
                                },
                            ],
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
                            kind: "process",
                            image: img(FLEXWORX, "process-sitewalk.webp", 197, 427, "Two people in hard hats seen through the glass wall of a workspace shell during a site walk"),
                            steps: [
                                {
                                    id: "brief",
                                    title: "Brief & Site Walk",
                                    text: "We study your brief, headcount, brand standards and handover date. We walk the shell space with you or your local representative. We flag any building constraints before design begins.",
                                },
                                {
                                    id: "customisation",
                                    title: "Space Customisation",
                                    // TODO(content): the client's own copy.
                                    text: "We lay out the floor around how your team works — zones, meeting rooms and brand finishes — and iterate the design with you until the space feels right.",
                                },
                                {
                                    id: "handover",
                                    title: "Final Handover",
                                    // TODO(content): the client's own copy.
                                    text: "We build, fit out and furnish the space, then hand over a move-in-ready office — with the service and support to keep it running day to day.",
                                },
                            ],
                        },
                    },
                ],
            },
            results: {
                eyebrow: "Results",
                title: "The experience brought together.",
                image: img(FLEXWORX, "results-marble-table.png", 1381, 817, "A visitor working at a round marble table in a sunlit Flexworx space"),
                presentation: "vignette",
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
        slug: TATA_TISCON,
        name: "Tata Tiscon",
        tag: "Web · Website",
        category: "website",
        blurb: "Tata Tiscon’s website brings product education, brand credibility and purchase pathways into one experience. Clear content hierarchy and practical service touchpoints connect the promise of stronger homes with the decisions involved in building them.",
        // The steel plant at night from the live site, with the card's 300px fade baked in.
        art: img(TATA_TISCON, "next-art.webp", 560, 440),
        caseStudy: {
            navTitle: "Tata Tiscon Website Design",
            palette: "ember",
            summary:
                "Tata Tiscon’s website brings product education, brand credibility and purchase pathways into one experience. Clear content hierarchy and practical service touchpoints connect the promise of stronger homes with the decisions involved in building them.",
            facts: [
                { label: "Role", value: "UI/UX Design Lead" },
                { label: "Timeline", value: "06 months" },
                { label: "Design Category", value: "Website Design" },
                { label: "Required For", value: "Website Upgrade" },
                { label: "Status", value: "Live", tone: "live" },
            ],
            overview: {
                eyebrow: "Overview",
                title: ["Building", "confidence", "before the first", "brick."],
                tracking: "normal",
                // "**…** emphasis"
                paragraphs: [
                    "Choosing reinforcement steel involves questions about quality, suitability and **whom to trust**. The website needs to **help visitors understand the product** while supporting the **practical decisions** that follow.",
                    "**Tata Tiscon serves an ecosystem** that includes home builders, engineers and dealers. This creates a central design challenge: **explain the essentials for visitors unfamiliar with steel while keeping detailed**.",
                    "**The design narrative** centres on connecting understanding with action, **helping visitors explore, evaluate and identify** a relevant next step.",
                ],
            },
            challenge: {
                eyebrow: "The Challenge",
                title: "What stood in the way.",
                lead: "A Design problem that is quite harder to solve than it actually looks.",
                problems: [
                    {
                        title: "Technical Details",
                        text: "Present rebar specifications and technical information clearly throughout the website, balancing depth with readability so dealers and buyers can easily find and understand the details needed to make informed decisions.",
                    },
                    {
                        title: "TG: Rural Dealers",
                        text: "Revamp the interface around rural dealers’ and buyers’ needs, improving everyday usability while preserving familiar interactions and keeping navigation simple, accessible and comfortable for both existing and new website visitors.",
                    },
                    {
                        title: "Usability Retention",
                        text: "Introduce subtle and intuitive UX improvements that encourage exploration and repeat visits, while preserving familiarity and ensuring existing users can comfortably navigate the website without feeling overwhelmed.",
                    },
                ],
            },
            research: {
                eyebrow: "Research",
                title: "What the evidence said.",
                lead: "Interviews, audits, analytics, competitor reviews.",
                findings: [
                    { value: "250+", label: "Dealers & Buyers Interview" },
                    { value: "~ 3.7K", label: "Approx. daily website visits" },
                    { value: "03", label: "Competitor products audited" },
                ],
                quote: {
                    // A buyer's own words, with the transliteration under it.
                    text: "हमको घर बनावे खातिर टाटा टिस्कॉन का सरिया लेना था बाकी वेबसाइट पर अपने इलाके का भरोसेमंद डीलर खोजे में थोड़ा दिक्कत हुआ डीलर का पता अउर फोन नंबर खोजने का तरीका थोड़ा आसान रहता, तो बढ़िया होता",
                    lang: "hi",
                    translation:
                        "“Humko ghar banave khaatir Tata Tiscon ka sariya lena tha. Baaki website par apne ilaake ka bharosemand dealer khojne mein thoda dikkat hua. Dealer ka pata aur phone number khojne ka tareeka thoda aasaan rehta, toh badhiya hota.”",
                    source: "- A Buyer from Jharkhand Rural Village",
                    align: "end",
                },
            },
            screens: {
                eyebrow: "Live Website",
                eyebrowTone: "live",
                title: "Go Live!",
                // "{site}" becomes the link to the live website.
                lead: "Visit the {site} website and give it a look.",
                site: { name: "Tata Tiscon", href: "https://www.tatatiscon.co.in/" },
                showcase: {
                    kind: "laptop",
                    image: img(TATA_TISCON, "live-site.webp", 1172, 759, "The Tata Tiscon home page: “Building Strength. Shaping Dreams.” over a steel plant at night"),
                    page: "tata-tiscon-home",
                },
                features: [
                    {
                        id: "rebar-blueprint",
                        eyebrow: "Feature one",
                        title: "Rebar Blueprint",
                        paragraphs: [
                            "Clear technical illustrations help users compare rebar diameters and understand dimensions. Labelled measurements make specifications easy to scan for dealers, buyers and construction professionals.",
                        ],
                        side: "right",
                        visual: {
                            kind: "image",
                            image: img(TATA_TISCON, "rebar-blueprint.webp", 1160, 1120, "A blueprint of 6, 8, 10 and 12 mm rebars, their cross-sections drawn to scale"),
                            tone: "dark",
                        },
                    },
                    {
                        id: "stories-of-joy",
                        eyebrow: "Feature two",
                        title: "Stories of Joy",
                        paragraphs: [
                            "An interactive map of India helps buyers select their state and easily locate authorised Tata Tiscon dealers in their region.",
                        ],
                        side: "left",
                        visual: {
                            kind: "image",
                            image: img(TATA_TISCON, "dealer-map.webp", 1160, 1120, "The dealer map of India with Uttar Pradesh selected"),
                            tone: "light",
                        },
                    },
                ],
            },
            results: {
                eyebrow: "Results",
                title: "Rebars. Reformed. Digitally.",
                image: img(TATA_TISCON, "results-chamber.png", 2760, 1406, "Looking down on a semicircular parliament chamber of green seats and timber desks"),
                presentation: "wide",
            },
            reflection: {
                eyebrow: "Reflection",
                title: "What I learned.",
                // "**…** emphasis"
                paragraphs: [
                    "**A Technical Brand website needs to connect explanation, evidence and action.** Product information becomes more useful when visitors can relate it to **a decision and identify where to go next.**",
                    "A valuable next step would be to **test product-understanding, pricing and dealer-finding tasks with first-time home builders and construction professionals** on mobile. Their behaviour would help reveal where detailed content supports confidence and where it creates unnecessary effort.",
                ],
            },
        },
    },
    {
        slug: URBAN_GUEST,
        name: "Urban Guest",
        tag: "Web · Website",
        category: "website",
        blurb: "Urban Guest brings accommodation discovery and bed selection into a clear visual experience. Consistent property cards, practical browsing categories and a graphical room view help visitors explore monthly stays and understand their choices before proceeding towards a reservation.",
        // The results photo, cropped with the card's 300px fade baked in.
        art: img(URBAN_GUEST, "next-art-alcove.webp", 645, 507),
        caseStudy: {
            navTitle: "Urban Guest Website",
            summary:
                "Urban Guest brings accommodation discovery and bed selection into a clear visual experience. Consistent property cards, practical browsing categories and a graphical room view help visitors explore monthly stays and understand their choices before proceeding towards a reservation.",
            facts: [
                { label: "Role", value: "UI/UX Design Lead" },
                { label: "Timeline", value: "01 month" },
                { label: "Design Category", value: "Website Design" },
                { label: "Required For", value: "Website Upgrade" },
                { label: "Status", value: "Under development", tone: "hold" },
            ],
            overview: {
                eyebrow: "Overview",
                title: ["Your professional", "stay is sorted."],
                // The design keeps all three paragraphs grey — no emphasis.
                paragraphs: [
                    "Urban Guest presents rooms, shared beds and rental accommodation through a common discovery experience. The design addresses decisions about location, start date, guest count, bed availability and monthly cost.",
                    "The homepage introduces available properties and explains the proposed stay journey. The listing page groups accommodation into browsing sections, with shortcuts for amenities, food facilities and move-in-ready homes. The detail page connects room selection with a graphical bed view and reservation summary.",
                    "The central design idea is to make the journey progressively more specific: help visitors explore an area, understand a property and consider the bed they intend to reserve.",
                ],
            },
            challenge: {
                eyebrow: "The Challenge",
                title: "What stood in the way.",
                lead: "A Design problem that is quite harder to solve than it actually looks.",
                problems: [
                    {
                        title: "Accommodation Clarity",
                        text: "Help visitors distinguish between rooms, shared beds and rental options using clear categories and consistent property cards, so they can explore suitable accommodation without feeling overwhelmed by the available choices.",
                    },
                    {
                        title: "Bed-Level Decisions",
                        text: "Make choosing a bed within a shared property easier to understand using room tabs and a graphical representation that connects individual sleeping spaces with the wider property and reservation context.",
                    },
                    {
                        title: "Reservation Confidence",
                        text: "Bring monthly pricing, stay duration, selected beds and booking conditions into a structured summary, helping visitors review their intended commitment before proceeding while keeping important details visible throughout the decision.",
                    },
                ],
            },
            research: {
                eyebrow: "Research",
                title: "What the evidence said.",
                lead: "Interviews, audits, analytics, competitor reviews.",
                findings: [
                    { value: "25", label: "Interviews and usability sessions" },
                    { value: "80%", label: "Of the professionals face difficulty" },
                    { value: "02", label: "Competitor products audited" },
                ],
                quote: {
                    text: "As a working professional, my only challenge staying away from home is to find the best place to stay with no brokers or scams involved. Until now, I have had many bad experiences…",
                    source: "- Aniket Shaw from Patna",
                    align: "end",
                },
            },
            screens: {
                eyebrow: "Key screens",
                title: "Every detail, sorted.",
                showcase: {
                    kind: "tabs",
                    tabs: [
                        {
                            id: "home",
                            label: "Home Page",
                            image: img(URBAN_GUEST, "live-site.webp", 1172, 1857, "The Urban Guest home page: search bar, a grid of property cards and the “Easy steps to a good stay” guide"),
                            page: "urban-guest-home",
                        },
                        // Built from the Figma "AIR BED" frame (no screenshot needed).
                        { id: "air-beds", label: "Air Beds", image: null, page: "urban-guest-air-beds" },
                        // Built from the Figma "AIR BED INFO PAGE" frame.
                        { id: "air-beds-info", label: "Air Beds Info", image: null, page: "urban-guest-air-bed-info" },
                    ],
                },
                features: [
                    {
                        id: "user-analysed",
                        eyebrow: "Feature one",
                        title: "User Analysed Features",
                        paragraphs: [
                            "Urban Guest analyses users’ searches to recommend room types, locations and amenities that match their preferences.",
                            "Personalised suggestions help users explore relevant options and find accommodation suited to their everyday needs.",
                        ],
                        side: "right",
                        // Live: the rows take turns as the "recommended" one
                        // until the visitor picks one. Icons are the design's
                        // 1254px originals at 3× their 125px slot.
                        visual: {
                            kind: "shortcuts",
                            label: "Three browsing shortcuts: homes with amenities, homes with food facilities and move-in-ready homes",
                            cta: "Browse homes",
                            items: [
                                // The design spells it "ammenities"; corrected here.
                                { id: "amenities", label: "Explore homes with amenities", icon: img(URBAN_GUEST, "shortcuts/washer.webp", 376, 376), motion: "spin" },
                                { id: "food", label: "Explore homes with food facilities", icon: img(URBAN_GUEST, "shortcuts/chef-hat.webp", 376, 376), motion: "bob" },
                                { id: "ready", label: "Move to ready homes", icon: img(URBAN_GUEST, "shortcuts/key.webp", 376, 376), motion: "turn" },
                            ],
                        },
                    },
                    {
                        id: "a-stay-that-fits",
                        eyebrow: "Feature two",
                        title: "A Stay That Fits",
                        paragraphs: [
                            "Shortcuts for amenities, food facilities and move-in-ready homes provide practical starting points for browsing. Familiar 3D objects communicate each category, while clear labels explain its purpose.",
                            "Grouped property sections offer additional routes through the catalogue, with consistent cards keeping comparison familiar throughout.",
                        ],
                        side: "left",
                        // Live: the pill follows the bed picked (or, until the
                        // visitor picks one, takes turns between them).
                        visual: {
                            kind: "beds",
                            image: img(URBAN_GUEST, "beds.webp", 580, 281, "The graphical room view: two beds side by side and a bedside table"),
                            top: 183,
                            beds: [
                                { id: "bed-1", status: "available", x: 0, width: 138 },
                                { id: "bed-2", status: "occupied", x: 182, width: 256 },
                            ],
                        },
                    },
                ],
            },
            results: {
                eyebrow: "Results",
                title: "The stay. The home. The bliss.",
                image: img(URBAN_GUEST, "results-alcove.webp", 1474, 665, "Two built-in bunk beds in a rounded honey-oak alcove, each with its own reading light"),
            },
            reflection: {
                eyebrow: "Reflection",
                title: "What I learned.",
                // TODO(content): the design reuses Flexworx's reflection copy
                // as a placeholder; shown as designed until the client writes
                // Urban Guest's own.
                paragraphs: [
                    "Designing for a workspace brand reinforced the **value of balancing atmosphere with practical clarity**. Large visuals can communicate how a space feels, but visitors also need to understand the services, locations and next steps.",
                    "I learned to **connect brand expression with useful content and consistent enquiry points**. In future iterations, **I would test service terminology and form completion with business decision-makers earlier.**",
                ],
            },
        },
    },
    {
        slug: GRIDLINE,
        name: "Gridline Film Festival",
        tag: "Social · Campaign",
        category: "campaigns",
        blurb: "GridLine’s communication brings independent films, filmmakers and audiences together under a shared identity. Festival branding, social creatives and digital promotion introduce the inaugural edition and guide interest towards delegate registration.",
        // The festival's lit marquee, with the card's 300px fade baked in.
        art: img(GRIDLINE, "next-art.webp", 560, 440),
        caseStudy: {
            palette: "blue",
            summary:
                "GridLine’s communication brings independent films, filmmakers and audiences together under a shared identity. The project centres on festival branding, social creatives and digital promotion that introduce the inaugural edition, communicate its programme and guide interest towards delegate registration.",
            facts: [
                { label: "Role", value: "Visual Designer" },
                { label: "Timeline", value: "02 months" },
                { label: "Design Category", value: "Campaign Creatives" },
                { label: "Required For", value: "Promotion" },
                { label: "Status", value: "Completed" },
            ],
            overview: {
                eyebrow: "Overview",
                // The design sets the two sentences a blank line apart.
                title: ["Independent", "stories.", " ", "A shared", "spotlight."],
                // The design keeps all three paragraphs grey — no emphasis.
                paragraphs: [
                    "GridLine’s inaugural edition brought a programme of independent features, shorts, documentaries and filmmaker conversations to Sujata Sadan, Kolkata, on 20–21 November 2026.",
                    "For a first edition, the communication needed to introduce an unfamiliar festival identity while giving audiences clear reasons to explore its programme. Individual films, recognised filmmakers and practical event information all needed space within the same campaign.",
                    "The central design idea was to create a recognisable festival presence while allowing each story to retain its own voice. Branding, programme communication and registration messaging connect discovery with the decision to attend.",
                ],
            },
            // The design spells these "Campaigns Details" / "Targetted Audience"; corrected here.
            details: {
                eyebrow: "Campaign Details",
                title: "Targeted Audience",
                rows: [
                    { label: "Edition", value: "Inaugural Edition" },
                    { label: "Dates", value: "20–21 November 2026" },
                    { label: "Venue", value: "Sujata Sadan, Hazra Road, Kolkata" },
                    { label: "Format", value: "Feature films, Shorts, Documentaries, Filmmaker Panel Discussions" },
                    { label: "Admission", value: "Registered delegates aged 18+" },
                ],
            },
            challenge: {
                eyebrow: "The Challenge",
                title: "What stood in the way.",
                lead: "A design problem that is quite harder to solve than it actually looks.",
                problems: [
                    {
                        title: "A New Festival Identity",
                        text: "Establish an identity for an inaugural film festival, communicating its independent spirit and curatorial credibility while creating a consistent presence across promotional materials and audience touchpoints throughout the campaign.",
                    },
                    {
                        title: "Programme Clarity",
                        text: "All campaign details had to be put into a clear hierarchy, helping audiences understand the programme and identify relevant experiences without feeling overwhelmed by competing event information.",
                    },
                    {
                        title: "Delegate Registration",
                        text: "Connect festival awareness with delegate registration through clear messaging and visible calls to action, helping interested audiences understand the experience, entry requirements and next steps before committing to their attendance.",
                    },
                ],
            },
            // TODO(content): the design reuses Urban Guest's figures and quote
            // as placeholders; shown as designed until the client sends the
            // festival's own.
            research: {
                eyebrow: "Research",
                title: "What the evidence said.",
                lead: "Interviews, audits, analytics, competitor reviews.",
                findings: [
                    { value: "25", label: "Interviews and usability sessions" },
                    { value: "80%", label: "Of the professionals face difficulty" },
                    { value: "02", label: "Competitor products audited" },
                ],
                quote: {
                    text: "As a working professional, my only challenge staying away from home is to find the best place to stay with no brokers or scams involved. Until now, I have had many bad experiences…",
                    source: "- Aniket Shaw from Patna",
                    align: "end",
                },
            },
            screens: {
                eyebrow: "Key Designs",
                title: "Touchpoints spotted.",
                showcase: {
                    kind: "posts",
                    account: { name: "Gridline Film Festival", avatar: "GLFF", posted: "6 months ago" },
                    // The campaign's feed posts (708 × 885, 4:5; Dissolving
                    // Boundaries came at 531 × 664). It opens as the design
                    // has it: GLFF ’26 · Dissolving Boundaries · Pieces of Self.
                    start: 1,
                    items: [
                        img(GRIDLINE, "posts/glff-26.webp", 708, 885, "GLFF ’26 poster: a man with a vintage film camera for a head, on orange — “Celebrating independent cinema.”"),
                        img(GRIDLINE, "posts/dissolving-boundaries.webp", 531, 664, "“Dissolving Boundaries” poster: a lime figure leaning into a pale one against a violet ground, 20–21 November 2026 at Sujata Sadan"),
                        img(GRIDLINE, "posts/pieces-of-self.webp", 708, 885, "“Pieces of Self” poster: two hands holding the torn halves of a blue portrait under red type"),
                        img(GRIDLINE, "posts/celebrating-cinema.webp", 708, 885, "“Celebrating Independent Cinema” poster: a winged vintage film camera on red"),
                        img(GRIDLINE, "posts/batt-koch.webp", 708, 885, "“A Story of a Past Waiting to Be Found.” — a family round an old man and his bicycle in a sunlit lane, for the film Batt Koch"),
                        img(GRIDLINE, "posts/take-your-seats.webp", 708, 885, "“Kolkata, take your seats.” — the opening-day post: thirteen films, two days, passes on Shindigs"),
                        img(GRIDLINE, "posts/meet-the-team.webp", 708, 885, "“Meet the GLFF’26 Team” over the inside of a Kolkata tram"),
                        img(GRIDLINE, "posts/thank-you.webp", 708, 885, "“Thank you for being part of GLFF ’26!” under the festival’s lit cinema marquee at night"),
                    ],
                },
                features: [
                    {
                        id: "one-festival",
                        eyebrow: "Feature one",
                        title: "One Festival. Many Stories.",
                        paragraphs: [
                            "Film-focused creatives give each title an individual moment within the campaign.",
                            "The design rationale is to balance consistency with the variety of the programme. Audiences should recognise GridLine while understanding what makes a particular film worth exploring.",
                        ],
                        side: "right",
                        // 1× crop of the design export (TODO(content): the original collage at 2×).
                        visual: {
                            kind: "image",
                            image: img(GRIDLINE, "feature-programme-full.webp", 580, 560, "A collage of the programme’s film posters: I, Poppy, Little Fishies, Batt Koch, If on a Winter’s Night and more"),
                            tone: "light",
                        },
                    },
                    {
                        id: "discovery-to-delegate",
                        eyebrow: "Feature two",
                        title: "From Discovery to Delegate",
                        paragraphs: [
                            "Registration-focused creatives connect the festival proposition with practical next steps. Clear dates, venue information and a direct Shindigs call to action help interested audiences understand where to continue.",
                        ],
                        side: "left",
                        // 1× crop of the design export (TODO(content): the original artwork at 2×).
                        visual: {
                            kind: "image",
                            image: img(GRIDLINE, "feature-discovery-full.webp", 580, 560, "“Celebrating Independent Cinema.” in red over hands in the clouds holding a vintage film camera"),
                            tone: "dark",
                        },
                    },
                ],
            },
            results: {
                eyebrow: "Results",
                title: "Absolute Cinema.",
                // 1× crop of the export with its edge fade baked in (TODO(content): the poster wall at 2×).
                image: img(GRIDLINE, "results.webp", 1280, 577, "A wall of the festival’s film posters dissolving into the dark"),
            },
            reflection: {
                eyebrow: "Reflection",
                title: "What I learned.",
                // TODO(content): the design reuses Flexworx's reflection copy
                // as a placeholder; shown as designed until the client writes
                // the festival's own.
                paragraphs: [
                    "Designing for a workspace brand reinforced the **value of balancing atmosphere with practical clarity**. Large visuals can communicate how a space feels, but visitors also need to understand the services, locations and next steps.",
                    "I learned to **connect brand expression with useful content and consistent enquiry points**. In future iterations, **I would test service terminology and form completion with business decision-makers earlier.**",
                ],
            },
        },
    },
    {
        slug: "emf-tiles",
        name: "EMF Tiles",
        tag: "Web · Website",
        category: "website",
        art: img("emf-tiles", "highlight-art.webp", 1770, 1005),
    },
    {
        slug: "the-qa",
        name: "The QA",
        tag: "Web · Website",
        category: "website",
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
