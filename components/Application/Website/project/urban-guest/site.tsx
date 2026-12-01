"use client"

import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react"
import Image from "next/image"
import { cn } from "@/lib/utils"

// The Urban Guest site, rebuilt in markup for the case study's page tabs
// (Figma "HOME" and "AIR BED"): the pieces every page shares — the frame
// root, header with its account menu, search bar, property cards, footer —
// and the property data. Each page (UrbanGuestHome, UrbanGuestAirBeds)
// stacks these with its own sections.
//
// Scale: SiteRoot sets Tailwind's `--spacing` to one design pixel of the
// frame (100cqw ÷ 1180; the frame's parent is the @container), so inside
// it `w-226` is the design's 226px, and the page shrinks as one piece on a
// phone. Nothing inside may be a container, or cqw would resolve against
// it. Type uses the same unit (TYPE). Keep the `length:` hint on
// `text-[…]` / `border-[…]` sizes, whatever the linter suggests: without it
// `cn` (tailwind-merge) reads them as colours and drops them next to a
// `text-[#…]` or `border-[#…]`. `text-box: trim-both cap alphabetic` (CAP)
// is Figma's leading-trim: text boxes are cap height, so the design's gaps
// are copied as they are.
//
// Navigation between pages goes through `onOpenTab(tabId)` (ScreenTabs
// switches the tab and glides its switcher back into view): "home",
// "air-beds", "air-beds-info". An id without a tab is ignored.
//
// Pictures are 1× crops of the design exports (public/img/projects/
// urban-guest/home/), with the view badge and the carousel dots painted
// out of each photo so the coded ones sit on a clean picture.
// TODO(content): the original photos, icons and avatar at 2×.
// The fonts are the site's Geist: the logo's Editorial Today and Rethink
// Sans aren't loaded (the portfolio ships Geist only) — the header logo
// uses the system serif, the footer one Geist Semibold.

export type OpenTab = (tabId: string) => void

export const DIR = "/img/projects/urban-guest/home"
export const CAP = "[text-box:trim-both_cap_alphabetic]"
export const TYPE = {
    xxs: "text-[length:--spacing(8.604)] leading-[1.28]",
    xs: "text-[length:--spacing(9.833)] leading-[1.32]",
    sm: "text-[length:--spacing(12.29)] leading-[1.3]",
    md: "text-[length:--spacing(14.75)] leading-[1.29]",
    lg: "text-[length:--spacing(17.21)] leading-[1.28]",
    xl: "text-[length:--spacing(22.125)] leading-[1.31]",
}
export const HAIRLINE = "border-[length:--spacing(0.615)]"
export const EASE = "duration-500 ease-(--ease-pf)"
// The design's soft halo around raised white surfaces (0 0 36.875px, 10%).
export const HALO = "shadow-[0_0_calc(var(--spacing)*36.875)_rgba(0,0,0,0.1)]"
const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"

// ── Data ───────────────────────────────────────────────────────────────

export type Property = {
    name: string
    photo: string
    alt: string
    views: string
    rating: string
    ref: string
    free: number
    beds: number
    price: string
    // Carousel dots over a pale photo are dark (the design's Baner, Aundh…).
    dots?: "dark"
}

export const PROPERTIES = {
    koregaonPark: { name: "Koregaon Park", photo: "koregaon-park", alt: "A sunlit room with a wooden desk by tall windows", views: "13K", rating: "4.92", ref: "1432", free: 5, beds: 10, price: "1,350" },
    wagoli: { name: "Wagoli", photo: "wagoli", alt: "A palm-lined residential street at dusk", views: "1.5K", rating: "3.76", ref: "8649", free: 5, beds: 30, price: "3,250" },
    deccanGymkhana: { name: "Deccan Gymkhana", photo: "deccan-gymkhana", alt: "A wooden A-frame cabin on stilts among autumn trees", views: "24K", rating: "4.56", ref: "0945", free: 2, beds: 8, price: "950" },
    hinjawadi: { name: "Hinjawadi", photo: "hinjawadi", alt: "High-rise towers above green fields under a blue sky", views: "20K", rating: "4.24", ref: "1289", free: 5, beds: 16, price: "2,352" },
    vimanNagar: { name: "Viman Nagar", photo: "viman-nagar", alt: "A cosy study with a red bench, desk lamp and laptop", views: "45K", rating: "4.76", ref: "5621", free: 25, beds: 38, price: "1,550" },
    baner: { name: "Baner", photo: "baner", alt: "A white cottage with a red roof below snowy mountains", views: "345", rating: "3.76", ref: "0909", free: 15, beds: 25, price: "3,250", dots: "dark" },
    hadapsar: { name: "Hadapsar", photo: "hadapsar", alt: "A bedroom in warm evening light with arched windows onto a lake", views: "900", rating: "4.56", ref: "3763", free: 2, beds: 17, price: "950" },
    aundh: { name: "Aundh", photo: "aundh", alt: "Palm trees and rooftops under a pale sky", views: "3K", rating: "4.24", ref: "8727", free: 9, beds: 12, price: "2,352", dots: "dark" },
    // The Air Beds page's "Perfect for professionals" row (Balewadi borrows
    // Viman Nagar's photo, as in the design).
    balewadi: { name: "Balewadi", photo: "viman-nagar", alt: "A cosy study with a red bench, desk lamp and laptop", views: "45K", rating: "4.76", ref: "5621", free: 25, beds: 38, price: "1,550" },
    wakad: { name: "Wakad", photo: "wakad", alt: "A sofa and floor lamp by a window onto dry hills", views: "345", rating: "3.76", ref: "0909", free: 15, beds: 25, price: "3,250", dots: "dark" },
    kharadi: { name: "Kharadi", photo: "kharadi", alt: "Rows of wooden bunk beds in a warmly lit dormitory", views: "900", rating: "4.56", ref: "3763", free: 2, beds: 17, price: "950" },
    kalyaniNagar: { name: "Kalyani Nagar", photo: "kalyani-nagar", alt: "Apartment towers above green fields under a cloudy sky", views: "3K", rating: "4.24", ref: "8727", free: 9, beds: 12, price: "2,352", dots: "dark" },
} satisfies Record<string, Property>

const CATEGORIES = [
    { id: "rooms", label: "Rooms in Homes", icon: "rooms-in-homes" },
    { id: "beds", label: "Share Beds", icon: "share-beds" },
    { id: "rentals", label: "Room Rentals", icon: "room-rentals" },
]

const MENU = [["Notifications", "Your Stays", "Account"], ["Help Centre", "Log Out"]]

// ── Frame ──────────────────────────────────────────────────────────────

export function SiteRoot({ children }: { children: ReactNode }) {
    return (
        <div
            style={{ "--spacing": "calc(100cqw / 1180)" } as CSSProperties}
            className="relative flex flex-col items-center bg-white font-sans text-black antialiased"
        >
            {children}
        </div>
    )
}

// ── Header ─────────────────────────────────────────────────────────────

// Logo · category switcher (its pick marked by a bar on the header's bottom
// edge) · account pill. Off the home page the logo leads home (`onHome`).
export function SiteHeader({ onHome }: { onHome?: () => void }) {
    const [category, setCategory] = useState(CATEGORIES[0].id)
    const logo = cn(CAP, "font-serif text-[length:--spacing(19.67)] leading-none font-bold tracking-[-0.03em] text-[#010101]")

    return (
        <header className="relative z-10 flex h-61.5 w-full items-center justify-between border-b-[length:--spacing(0.615)] border-[#E0E0E0] bg-[#FAFAFA] px-57.5">
            {onHome ? (
                <button type="button" onClick={onHome} aria-label="Urban Guest home" className={cn(logo, "rounded-[--spacing(3)] transition-opacity hover:opacity-70", FOCUS)}>
                    Urban Guest
                </button>
            ) : (
                <p className={logo}>Urban Guest</p>
            )}

            <div role="group" aria-label="Stay type" className="flex items-center gap-59">
                {CATEGORIES.map((item) => {
                    const active = item.id === category
                    return (
                        <button
                            key={item.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setCategory(item.id)}
                            className="group/cat relative flex items-center gap-9.75 rounded-[--spacing(6)] outline-offset-[--spacing(4)] focus-visible:outline-2 focus-visible:outline-black"
                        >
                            <span className="relative size-30.75">
                                <Image
                                    src={`${DIR}/${item.icon}.webp`}
                                    alt=""
                                    width={44}
                                    height={44}
                                    className={cn("absolute top-1/2 left-1/2 size-43 max-w-none -translate-1/2 transition-transform motion-safe:group-hover/cat:scale-110", EASE)}
                                />
                            </span>
                            <span className={cn(CAP, TYPE.xs, "transition-colors duration-300", active ? "font-medium text-black" : "text-[#717171] group-hover/cat:text-black")}>{item.label}</span>
                            <span
                                aria-hidden
                                className={cn("absolute inset-x-0 -bottom-15.25 h-2 origin-center rounded-t-full bg-black transition-transform", EASE, active ? "scale-x-100" : "scale-x-0")}
                            />
                        </button>
                    )
                })}
            </div>

            <AccountMenu />
        </header>
    )
}

// The menu + avatar pill, and the account menu the design keeps hidden
// (154 wide, its right edge on the pill's, just under the header). It is a
// preview, so its rows are text, not links; Escape or a click outside closes it.
function AccountMenu() {
    const [open, setOpen] = useState(false)
    const menuId = useId()
    const rootRef = useRef<HTMLDivElement>(null)
    const buttonRef = useRef<HTMLButtonElement>(null)

    useEffect(() => {
        if (!open) return
        const onPointer = (event: PointerEvent) => {
            if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
        }
        const onKey = (event: KeyboardEvent) => {
            if (event.key !== "Escape") return
            setOpen(false)
            buttonRef.current?.focus()
        }
        document.addEventListener("pointerdown", onPointer)
        document.addEventListener("keydown", onKey)
        return () => {
            document.removeEventListener("pointerdown", onPointer)
            document.removeEventListener("keydown", onKey)
        }
    }, [open])

    return (
        <div ref={rootRef} className="relative">
            <button
                ref={buttonRef}
                type="button"
                aria-expanded={open}
                aria-controls={menuId}
                aria-label="Account menu"
                onClick={() => setOpen((value) => !value)}
                className={cn(
                    "flex h-39.25 w-69 items-center justify-between rounded-full border-[#E0E0E0] bg-[#FAFAFA] pr-7.25 pl-13 transition-shadow hover:shadow-[0_2px_8px_rgba(0,0,0,0.12)]",
                    FOCUS,
                    open && "shadow-[0_2px_8px_rgba(0,0,0,0.12)]",
                    HAIRLINE
                )}
            >
                <span aria-hidden className="flex w-13.25 flex-col gap-3">
                    {[0, 1, 2].map((line) => (
                        <span key={line} className="h-[--spacing(1.23)] rounded-full bg-black" />
                    ))}
                </span>
                <span className="relative size-24.5">
                    <Image src={`${DIR}/avatar.webp`} alt="" width={26} height={26} className="size-full rounded-full" />
                    <span aria-hidden className="absolute -top-0.5 -right-0.75 size-7.5 rounded-full border-[length:--spacing(0.615)] border-[#FAFAFA] bg-[#FF2121]" />
                </span>
            </button>

            <div
                id={menuId}
                data-open={open || undefined}
                className={cn(
                    "absolute top-[calc(100%+var(--spacing)*12.5)] right-0 flex w-154 origin-top-right flex-col gap-22 rounded-[--spacing(7.375)] bg-white px-9.75 py-14.75 shadow-[0_8px_28px_rgba(0,0,0,0.14)]",
                    "invisible scale-95 opacity-0 transition-[opacity,scale,visibility] duration-200 data-open:visible data-open:scale-100 data-open:opacity-100"
                )}
            >
                {MENU.map((group, index) => (
                    <div key={index} className="contents">
                        {index > 0 && <span aria-hidden className="h-px bg-[#CBCBCB]" />}
                        <ul className="flex flex-col gap-22">
                            {group.map((item) => (
                                <li key={item} className={cn(CAP, TYPE.xs, "flex items-center justify-between font-medium")}>
                                    {item}
                                    {index === 0 && (
                                        <svg aria-hidden viewBox="0 0 24 24" className="size-14.75" fill="none" stroke="black" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                                            <path d="m9.5 7 5 5-5 5" />
                                        </svg>
                                    )}
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>
        </div>
    )
}

// ── Search ─────────────────────────────────────────────────────────────

// 688 × 54.5. `raised` = the Air Beds page's version, lifted off its grey
// band by the design's halo.
export function SearchBar({ raised, className }: { raised?: boolean; className?: string }) {
    return (
        <div className={cn("flex h-54.5 w-688.5 items-center gap-30.75 rounded-full border-[#E0E0E0] bg-white py-14.75 pr-14.75 pl-30.75", HAIRLINE, raised && HALO, className)}>
            <SearchField label="Where" hint="Search destination" />
            <span aria-hidden className="h-23.25 w-px bg-[#E0E0E0]" />
            <SearchField label="Start From" hint="Add date you want to start staying" />
            <span aria-hidden className="h-23.25 w-px bg-[#E0E0E0]" />
            <SearchField label="Who" hint="Add guests" />
            <span aria-hidden className={cn("grid size-23.25 shrink-0 place-items-center rounded-full bg-black transition-transform motion-safe:hover:scale-110", EASE)}>
                <svg viewBox="0 0 10 10" className="size-9.75" fill="none" stroke="white" strokeWidth={0.95} strokeLinecap="round">
                    <circle cx="4.3" cy="4.3" r="3.4" />
                    <path d="M6.9 6.9 9 9" />
                </svg>
            </span>
        </div>
    )
}

// One field of the search bar, with the soft chip it lights on hover.
function SearchField({ label, hint }: { label: string; hint: string }) {
    return (
        <div className="relative isolate flex w-155 flex-col gap-9.75 before:absolute before:-inset-x-15 before:-inset-y-9.5 before:-z-10 before:rounded-full before:bg-[#F2F2F2] before:opacity-0 before:transition-opacity hover:before:opacity-100">
            <span className={cn(CAP, TYPE.xs, "font-medium")}>{label}</span>
            <span className={cn(CAP, TYPE.xs, "whitespace-nowrap text-[#717171]")}>{hint}</span>
        </div>
    )
}

// ── Properties ─────────────────────────────────────────────────────────

// Four 226px cards spread across the row (the design's space-between).
export function PropertyGrid({ properties, onOpenTab, label, className }: { properties: Property[]; onOpenTab?: OpenTab; label: string; className?: string }) {
    return (
        <ul aria-label={label} className={cn("grid w-full grid-cols-[repeat(4,--spacing(226))] justify-between", className)}>
            {properties.map((property) => (
                <PropertyCard key={property.name} property={property} onOpen={onOpenTab && (() => onOpenTab("air-beds-info"))} />
            ))}
        </ul>
    )
}

// The whole card opens the Air Beds Info page: its name is the button, and
// the button's ::after stretches over the card.
function PropertyCard({ property, onOpen }: { property: Property; onOpen?: () => void }) {
    return (
        <li className="group/card relative flex flex-col gap-14.75 rounded-[--spacing(7.375)] outline-offset-[--spacing(6)] has-focus-visible:outline-2 has-focus-visible:outline-black">
            <div className="relative h-215 overflow-hidden rounded-[--spacing(7.375)] bg-[#EDEDED]">
                <Image
                    src={`${DIR}/${property.photo}.webp`}
                    alt={property.alt}
                    width={224}
                    height={213}
                    sizes="(min-width: 1280px) 226px, 20vw"
                    className="size-full object-cover transition-transform duration-700 ease-(--ease-pf) motion-safe:group-hover/card:scale-[1.06]"
                />
                <span className={cn("absolute top-14.75 left-13 flex h-24.5 items-center gap-6 rounded-full border-[#717171] bg-black/75 px-7.5 text-white backdrop-blur-[--spacing(1.23)]", HAIRLINE)}>
                    <EyeIcon />
                    <span className={cn(CAP, TYPE.xs, "font-medium")}>
                        {property.views}
                        <span className="sr-only"> views</span>
                    </span>
                </span>
                <span aria-hidden className="absolute bottom-14.75 left-1/2 flex -translate-x-1/2 gap-5">
                    {[0, 1, 2, 3, 4].map((dot) => (
                        <span key={dot} className={cn("size-5 rounded-full", dot === 0 ? "bg-white" : property.dots === "dark" ? "bg-black/30" : "bg-white/30")} />
                    ))}
                </span>
            </div>

            <div className="flex flex-col gap-14.75 px-5">
                <div className="flex items-center justify-between gap-9.75">
                    {onOpen ? (
                        <button type="button" onClick={onOpen} className={cn(CAP, TYPE.md, "text-left font-medium outline-none after:absolute after:inset-0 after:content-['']")}>
                            {property.name}
                        </button>
                    ) : (
                        <p className={cn(CAP, TYPE.md, "font-medium")}>{property.name}</p>
                    )}
                    <p className="flex items-center gap-5">
                        <svg aria-hidden viewBox="0 0 24 24" className="size-9.75">
                            <path d="m12 1.8 3.1 6.6 7.2.9-5.3 5 1.4 7.1L12 17.9l-6.4 3.5L7 14.3l-5.3-5 7.2-.9L12 1.8Z" />
                        </svg>
                        <span className={cn(CAP, TYPE.sm, "font-medium")}>
                            <span className="sr-only">Rated </span>
                            {property.rating}
                        </span>
                    </p>
                </div>
                <div className="flex flex-col gap-9.75 font-medium text-[#717171]">
                    <p className={cn(CAP, TYPE.xs)}>Ref Code: {property.ref}</p>
                    <p className={cn(CAP, TYPE.sm)}>
                        <span className={TYPE.xs}>Available: </span>
                        <span className="text-black">{property.free} beds</span>
                        <span className={TYPE.xs}> out of {property.beds} beds</span>
                    </p>
                </div>
                <p className={cn(CAP, TYPE.sm, "font-medium")}>
                    ₹ {property.price} <span className={cn(TYPE.xs, "text-[#717171]")}>per bed/month</span>
                </p>
            </div>
        </li>
    )
}

// ── Footer ─────────────────────────────────────────────────────────────

// 361px, with the design's single thick curl (Vector 4440, traced from the
// export). "Air Beds" opens that page — or, on it, is marked as current.
export function SiteFooter({ onOpenTab, current, className }: { onOpenTab?: OpenTab; current?: "air-beds"; className?: string }) {
    return (
        <footer className={cn("relative h-361.25 w-full overflow-hidden bg-[#F7F7F7]", className)}>
            <svg aria-hidden viewBox="0 0 1172 361" className="absolute inset-0 size-full" fill="none">
                <path
                    d="M801 -20C812 60 840 150 930 180C980 196 1028 180 1028 140C1028 112 1010 97 988 97C964 97 948 116 948 145C948 230 990 300 1070 312C1110 318 1150 318 1200 318"
                    stroke="#E6E6E6"
                    strokeWidth={33.2}
                />
            </svg>

            <p className={cn(CAP, "absolute top-72 left-61.5 text-[length:--spacing(42.71)] leading-none font-semibold tracking-[-0.06em] text-[#010101]")}>Urban Guest</p>

            <div className="absolute top-131.5 left-61.5 flex w-574 flex-col gap-46">
                <div className="flex gap-59">
                    <FooterColumn title="Navigation" className="w-206">
                        <span>About Us</span>
                        {current === "air-beds" ? (
                            <span aria-current="page" className="font-medium text-black">
                                Air Beds
                            </span>
                        ) : (
                            <button type="button" onClick={() => onOpenTab?.("air-beds")} className={cn("rounded-[--spacing(3)] transition-colors hover:text-black", FOCUS)}>
                                Air Beds
                            </button>
                        )}
                        <span>Rental</span>
                    </FooterColumn>
                    <FooterColumn title="Support">
                        <span>New Features</span>
                        <span>Refund Policy</span>
                        <span>Terms &amp; Conditions</span>
                    </FooterColumn>
                </div>
                <FooterColumn title="Contact">
                    <span>
                        Call us at: <span className="font-medium text-[#3B3B3B]">+91 9876543210</span>
                    </span>
                    <span>
                        email us at: <span className="font-medium text-[#3B3B3B]">info@urbanguest.in</span>
                    </span>
                </FooterColumn>
            </div>

            <span className={cn("absolute top-62 left-982 grid h-39.25 w-136.5 place-items-center rounded-[--spacing(7.375)] border-[#CBCBCB] bg-white/75 transition-colors hover:bg-white", HAIRLINE)}>
                <span className={cn(CAP, TYPE.sm, "font-medium")}>Log In / Sign Up</span>
            </span>

            <p className={cn(CAP, TYPE.xs, "absolute bottom-30.5 left-1/2 -translate-x-1/2 font-medium whitespace-nowrap text-[#4A4A4A]")}>© 2025 Urban Guest • Privacy Policy</p>
        </footer>
    )
}

function FooterColumn({ title, className, children }: { title: string; className?: string; children: ReactNode }) {
    return (
        <div className={cn("flex flex-col gap-14.75", className)}>
            <p className={cn(CAP, TYPE.sm, "font-medium")}>{title}</p>
            <div className={cn(CAP, TYPE.sm, "flex gap-22 whitespace-nowrap text-[#717171]")}>{children}</div>
        </div>
    )
}

// ── Icons ──────────────────────────────────────────────────────────────

// vuesax "bold" arrow-right / arrow-circle-right: a filled disc with an
// arrow knocked out of it. `arrowClassName` colours the arrow (default white).
export function ArrowCircle({ className, arrowClassName }: { className?: string; arrowClassName?: string }) {
    return (
        <svg aria-hidden viewBox="0 0 24 24" className={className}>
            <circle cx="12" cy="12" r="10" fill="currentColor" />
            <path d="M10.5 8.5 14 12l-3.5 3.5" fill="none" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={cn("stroke-white", arrowClassName)} />
        </svg>
    )
}

function EyeIcon() {
    return (
        <svg aria-hidden viewBox="0 0 24 24" className="size-14.75" fill="none" stroke="currentColor" strokeWidth={1.5}>
            <path d="M15.58 12a3.58 3.58 0 1 1-7.16 0 3.58 3.58 0 0 1 7.16 0Z" />
            <path d="M12 20.27c3.53 0 6.82-2.08 9.11-5.68.9-1.41.9-3.78 0-5.19-2.29-3.6-5.58-5.68-9.11-5.68-3.53 0-6.82 2.08-9.11 5.68-.9 1.41-.9 3.78 0 5.19 2.29 3.6 5.58 5.68 9.11 5.68Z" />
        </svg>
    )
}
