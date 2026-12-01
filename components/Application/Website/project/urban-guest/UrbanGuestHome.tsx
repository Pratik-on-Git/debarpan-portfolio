"use client"

import type { ReactNode } from "react"
import { cn } from "@/lib/utils"
import { ArrowCircle, CAP, EASE, HAIRLINE, PROPERTIES, PropertyGrid, SearchBar, SiteFooter, SiteHeader, SiteRoot, TYPE, type OpenTab } from "./site"

// The Urban Guest home page (Figma "HOME", 1180 × 1865) — see site.tsx for
// the scale and the shared pieces. Header · search · eight property cards ·
// "Explore Air Beds" · "Easy steps to a good stay" · footer.
//
// Live parts (the case study's "UI updates" on top of the static design):
// the category switcher and account menu (site.tsx); hover on search
// fields, cards and steps; a card opens Air Beds Info; "Explore Air Beds"
// lets out the arrow the design keeps hidden and, like the footer's "Air
// Beds", opens the Air Beds page.

const GRID = [
    PROPERTIES.koregaonPark,
    PROPERTIES.wagoli,
    PROPERTIES.deccanGymkhana,
    PROPERTIES.hinjawadi,
    PROPERTIES.vimanNagar,
    PROPERTIES.baner,
    PROPERTIES.hadapsar,
    PROPERTIES.aundh,
]

type Step = { title: string; text: string; icon: ReactNode }
const STEPS: Step[] = [
    { title: "Choose Property", text: "Choose a property where you’d like to stay with all the necessary amenities.", icon: <BuildingIcon /> },
    { title: "Choose your Airbed(s)", text: "After you’ve chosen the property, select your favourite available bed(s).", icon: <AirbedIcon /> },
    { title: "Complete Payment", text: "Review your property and airbed(s) and make the payment to book the airbed(s).", icon: <CardTickIcon /> },
    { title: "Submit Documents", text: "Submit all the necessary documents and complete your profile to wait for approval.", icon: <DocumentIcon /> },
    { title: "Get Verified", text: "After the owner has reviewed all you documents, you get a verified badge.", icon: <VerifyIcon /> },
    { title: "Enjoy Your Stay", text: "Finally, enjoy your stay at Pune’s finest air bedding facility.", icon: <EmojiIcon /> },
]

export default function UrbanGuestHome({ onOpenTab }: { onOpenTab?: OpenTab }) {
    return (
        <SiteRoot>
            <SiteHeader />
            <SearchBar className="mt-46" />

            <div className="mt-46 flex w-full flex-col items-center gap-53 px-61.5 pb-46">
                <PropertyGrid label="Properties" properties={GRID} onOpenTab={onOpenTab} className="gap-y-61.5" />

                <button
                    type="button"
                    onClick={() => onOpenTab?.("air-beds")}
                    className={cn(
                        "group/explore flex h-39.25 items-center rounded-full border-[#E0E0E0] bg-white px-14.75 transition-colors hover:border-[#CBCBCB] hover:bg-[#F5F5F5]",
                        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black",
                        HAIRLINE
                    )}
                >
                    <span className={cn(CAP, TYPE.sm, "font-medium")}>Explore Air Beds</span>
                    {/* The design's hidden "arrow-circle-right", let out on hover. */}
                    <span className={cn("grid grid-cols-[0fr] transition-[grid-template-columns,margin] group-hover/explore:ml-6 group-hover/explore:grid-cols-[1fr] group-focus-visible/explore:ml-6 group-focus-visible/explore:grid-cols-[1fr]", EASE)}>
                        <span className="overflow-hidden">
                            <ArrowCircle className="size-14.75" />
                        </span>
                    </span>
                </button>
            </div>

            <section aria-label="Easy steps to a good stay" className="flex w-full flex-col gap-34.5 px-61.5 py-46">
                <h3 className={cn(CAP, TYPE.xl, "font-medium")}>Easy steps to a good stay</h3>
                <ol className="grid grid-cols-3 gap-x-12 gap-y-14.75">
                    {STEPS.map((step) => (
                        <li
                            key={step.title}
                            className={cn(
                                "group/step relative h-161 rounded-[--spacing(14.75)] border-[length:--spacing(1.23)] border-[#E0E0E0] bg-white text-[#717171] transition-colors",
                                "hover:border-[#B8B8B8] hover:text-black",
                                EASE
                            )}
                        >
                            <span aria-hidden className={cn("absolute top-15.5 left-17 block h-31 w-34.5 transition-transform motion-safe:group-hover/step:-translate-y-2", EASE)}>
                                {step.icon}
                            </span>
                            <p className={cn(CAP, TYPE.lg, "absolute top-96 left-17.25 font-medium text-[#3B3B3B]")}>{step.title}</p>
                            <p className={cn(CAP, TYPE.sm, "absolute inset-x-17.25 top-120 font-medium text-[#808080]")}>{step.text}</p>
                        </li>
                    ))}
                </ol>
            </section>

            <SiteFooter onOpenTab={onOpenTab} />
        </SiteRoot>
    )
}

// ── Step icons (vuesax "linear", redrawn) ──────────────────────────────

const STROKE = { fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" } as const

function BuildingIcon() {
    return (
        <svg viewBox="0 0 24 24" className="size-full" {...STROKE}>
            <path d="M2 22h20M19.78 22.01v-4.46M19.8 10.89c-1.22 0-2.2.98-2.2 2.2v2.27c0 1.22.98 2.2 2.2 2.2 1.22 0 2.2-.98 2.2-2.2v-2.27c0-1.22-.98-2.2-2.2-2.2ZM2.1 22V6.03C2.1 4.02 3.1 3 5.09 3h6.23c1.99 0 2.98 1.02 2.98 3.03V22M5.8 8.25h4.95M5.8 12h4.95M8.25 22v-3.75" />
        </svg>
    )
}

// The design's own bed (five rectangles), in its 34.64 × 30.92 box.
function AirbedIcon() {
    const rect = { fill: "white", stroke: "currentColor", strokeWidth: 1.84, rx: 1.36 } as const
    return (
        <svg viewBox="0 0 34.64 30.92" className="size-full">
            <rect x="6.9" y="23.4" width="1.1" height="3.8" {...rect} />
            <rect x="26.7" y="23.4" width="1.1" height="3.8" {...rect} />
            <rect x="7.1" y="4.6" width="20.1" height="16.7" {...rect} />
            <rect x="10.7" y="12.8" width="13.3" height="5" {...rect} />
            <rect x="3" y="16.1" width="28.6" height="8.5" {...rect} />
        </svg>
    )
}

function CardTickIcon() {
    return (
        <svg viewBox="0 0 24 24" className="size-full" {...STROKE}>
            <path d="M2 8.5h12M6 16.5h4M22 11.5V8.1C22 4.6 21.1 3.5 17.6 3.5H6.4C2.9 3.5 2 4.6 2 8.1v7.8c0 3.5.9 4.6 4.4 4.6H13" />
            <circle cx="18" cy="18" r="4" />
            <path d="m16.44 18 1.03 1.03 2.13-1.97" />
        </svg>
    )
}

function DocumentIcon() {
    return (
        <svg viewBox="0 0 24 24" className="size-full" {...STROKE}>
            <path d="M22 10v5c0 5-2 7-7 7H9c-5 0-7-2-7-7V9c0-5 2-7 7-7h5" />
            <path d="M22 10h-4c-3 0-4-1-4-4V2l8 8ZM7 13h6M7 17h4" />
        </svg>
    )
}

function VerifyIcon() {
    return (
        <svg viewBox="0 0 24 24" className="size-full" {...STROKE}>
            <path d="m8.38 12 2.41 2.42 4.83-4.84" />
            <path d="M10.75 2.45c.69-.59 1.82-.59 2.52 0l1.58 1.36c.3.26.86.47 1.26.47h1.7c1.06 0 1.93.87 1.93 1.93v1.7c0 .39.21.96.47 1.26l1.36 1.58c.59.69.59 1.82 0 2.52l-1.36 1.58c-.26.3-.47.86-.47 1.26v1.7c0 1.06-.87 1.93-1.93 1.93h-1.7c-.39 0-.96.21-1.26.47l-1.58 1.36c-.69.59-1.82.59-2.52 0l-1.58-1.36c-.3-.26-.86-.47-1.26-.47H6.18c-1.06 0-1.93-.87-1.93-1.93V16.1c0-.39-.21-.95-.46-1.25l-1.35-1.59c-.58-.69-.58-1.81 0-2.5l1.35-1.59c.25-.3.46-.86.46-1.25V6.2c0-1.06.87-1.93 1.93-1.93h1.73c.39 0 .96-.21 1.26-.47l1.58-1.35Z" />
        </svg>
    )
}

function EmojiIcon() {
    return (
        <svg viewBox="0 0 24 24" className="size-full" {...STROKE} strokeWidth={1.75}>
            <path d="M9 22h6c5 0 7-2 7-7V9c0-5-2-7-7-7H9C4 2 2 4 2 9v6c0 5 2 7 7 7Z" />
            <path d="M7 8.75c1-1 2.63-1 3.64 0M13.36 8.75c1-1 2.63-1 3.64 0M8.4 13h7.2c.5 0 .9.4.9.9 0 2.49-2.01 4.5-4.5 4.5s-4.5-2.01-4.5-4.5c0-.5.4-.9.9-.9Z" />
        </svg>
    )
}
