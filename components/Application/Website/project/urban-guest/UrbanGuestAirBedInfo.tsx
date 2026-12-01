"use client"

import { useId, useState, type ReactNode } from "react"
import Image from "next/image"
import { cn } from "@/lib/utils"
import { CAP, DIR, EASE, SiteFooter, SiteHeader, SiteRoot, TYPE, type OpenTab } from "./site"

// The Urban Guest Air Bed Info page (Figma "AIR BED INFO PAGE", 1180 ×
// 1383) — see site.tsx for the scale and the shared pieces. Header · a
// 505px column (title, room switcher, the bed illustration, three
// features, "About this place") beside the 320px booking card · footer.
// Positions are the design's, 4px in (its frame has no bezel; ours does).
//
// Live parts on top of the static design — the booking actually works:
// - Room 01/02/03 switch rooms; each room remembers its own beds;
// - the two beds in the illustration are buttons that select / deselect
//   (a check badge marks a picked bed); "Bed selected", the price lines
//   and the total follow the count;
// - the info dot on "Contract of" shows the tooltip the design keeps hidden;
// - "Reserve" confirms (and undoes on a second press); with no bed picked
//   it asks for one and stays disabled;
// - the logo leads home, the footer's "Air Beds" back to the listing.
//
// Numbers: the design's own (₹8,200 a bed, taxes ₹3,600 on two beds →
// ₹1,800 a bed, total ₹20,000 for two). Its first line read "₹ 10,000 x 2
// beds" beside ₹16,400; it's written here with the ₹8,200 that adds up.
// TODO(content): the discount line is "₹ xxxx" in the design — shown as a
// dash until the client says what the 10% applies to.

const RATE = 8200
const TAX_PER_BED = 1800
const ROOMS = ["Room 01", "Room 02", "Room 03"]
// The two beds in the illustration, in % of its 505 × 169 box.
const BEDS = [
    { label: "Left bed", left: 16.8, width: 31 },
    { label: "Right bed", left: 52.4, width: 31 },
]

const rupees = (value: number) => `₹ ${value.toLocaleString("en-IN")}`
const pad = (value: number) => String(value).padStart(2, "0")

export default function UrbanGuestAirBedInfo({ onOpenTab }: { onOpenTab?: OpenTab }) {
    const [room, setRoom] = useState(1)
    // Room 02 opens with both beds picked, as in the design.
    const [picked, setPicked] = useState<number[][]>([[], [0, 1], []])
    const [reserved, setReserved] = useState(false)
    const beds = picked[room]
    const count = beds.length

    const toggleBed = (bed: number) => {
        setReserved(false)
        setPicked((all) => all.map((list, index) => (index !== room ? list : list.includes(bed) ? list.filter((b) => b !== bed) : [...list, bed].sort())))
    }

    return (
        <SiteRoot>
            <SiteHeader onHome={onOpenTab && (() => onOpenTab("home"))} />

            <div className="flex w-full items-start gap-109.5 pt-46 pl-119">
                {/* ── Left column ─────────────────────────────────────── */}
                <div className="flex w-505 flex-col">
                    <h3 className={cn(CAP, TYPE.md, "font-medium")}>Air Bed in Rajarhat, New Town, Action Area - II</h3>
                    <p className={cn(CAP, TYPE.xs, "mt-14.75 font-medium tracking-[0.02em] text-[#3B3B3B]")}>3 bhk • 6 single beds • 3 bathrooms</p>

                    <div role="group" aria-label="Rooms" className="mt-46.25 flex gap-10.5">
                        {ROOMS.map((label, index) => {
                            const active = index === room
                            return (
                                <button
                                    key={label}
                                    type="button"
                                    aria-pressed={active}
                                    onClick={() => {
                                        setRoom(index)
                                        setReserved(false)
                                    }}
                                    className={cn(
                                        "flex h-38.5 flex-1 items-center justify-center rounded-[--spacing(10.45)] border-[length:--spacing(0.615)] transition-colors duration-300",
                                        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black",
                                        active ? "border-black bg-black text-white" : "border-[#CBCBCB] bg-white hover:border-black"
                                    )}
                                >
                                    <span className={cn(CAP, TYPE.sm, "font-medium tracking-[0.02em]")}>{label}</span>
                                </button>
                            )
                        })}
                    </div>

                    {/* The bed picker: the illustration with a button over each bed. */}
                    <div className="relative mt-30.75 h-168.75">
                        <Image src={`${DIR}/twin-beds.webp`} alt="Two wooden single beds with green covers, each beside a bedside table" width={505} height={169} className="size-full" />
                        {BEDS.map((bed, index) => {
                            const on = beds.includes(index)
                            return (
                                <button
                                    key={bed.label}
                                    type="button"
                                    aria-pressed={on}
                                    aria-label={`${bed.label}, ${ROOMS[room]}`}
                                    onClick={() => toggleBed(index)}
                                    style={{ left: `${bed.left}%`, width: `${bed.width}%` }}
                                    className={cn(
                                        "group/bed absolute top-[15%] h-[72%] rounded-[--spacing(10)] outline-offset-[--spacing(3)] transition-colors",
                                        "hover:bg-black/[0.035] focus-visible:outline-2 focus-visible:outline-black"
                                    )}
                                >
                                    <span
                                        aria-hidden
                                        className={cn(
                                            "absolute -top-6 -right-6 grid size-20 place-items-center rounded-full border-[length:--spacing(1.23)] transition-[background-color,border-color,scale,opacity]",
                                            EASE,
                                            on ? "border-black bg-black text-white" : "scale-75 border-[#CBCBCB] bg-white text-[#717171] opacity-0 group-hover/bed:scale-100 group-hover/bed:opacity-100 group-focus-visible/bed:scale-100 group-focus-visible/bed:opacity-100"
                                        )}
                                    >
                                        <svg viewBox="0 0 24 24" className="size-12" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                                            {on ? <path d="m6 12.5 4 4 8-9" /> : <path d="M12 6v12M6 12h12" />}
                                        </svg>
                                    </span>
                                </button>
                            )
                        })}
                    </div>
                    <p className={cn(CAP, TYPE.sm, "mt-30.75 text-center text-[#808080]")}>‘This is a graphical representation of bed selection in a room’</p>

                    <hr className="mt-46 border-t-[length:--spacing(1.23)] border-[#E0E0E0]" />
                    <ul className="mt-44.25 flex flex-col gap-29.5">
                        <Feature icon={<PeopleIcon />} title="Room in a shared unit" text="Your room with a shared partner and shared rental unit." />
                        <Feature icon={<MapIcon />} title="20-min away from airport" text="You will stay very near to the Pune airport." />
                        <Feature icon={<BoardIcon />} title="Free cancellation within 5 days of booking" text="Cancel within 5 days of booking to receive your money." />
                    </ul>
                    <hr className="mt-44.25 border-t-[length:--spacing(1.23)] border-[#E0E0E0]/70" />

                    <h4 className={cn(CAP, TYPE.xl, "mt-46 font-medium")}>About this place</h4>
                    <p className={cn(CAP, TYPE.sm, "mt-29.5")}>
                        Room, in quiet area, 15 minutes walk from the train station and the city centre, 10 minutes’ walk from the conservatory, omega zenith and mont faron hikes. Bus 20 on the
                        street provides access to the Mourillon beaches. Parking spaces on the street.
                    </p>
                    <hr className="mt-29.5 border-t-[length:--spacing(1.23)] border-[#E0E0E0]/70" />
                    <p className={cn(CAP, TYPE.sm, "mt-29.5")}>
                        Guest access
                        <br />
                        Possibility of kitchen access
                    </p>
                </div>

                {/* ── Booking card ────────────────────────────────────── */}
                <BookingCard count={count} reserved={reserved} onReserve={() => setReserved((value) => !value)} />
            </div>

            <SiteFooter onOpenTab={onOpenTab} className="mt-44" />
        </SiteRoot>
    )
}

// 320 × 501, every block at the design's own position inside it.
function BookingCard({ count, reserved, onReserve }: { count: number; reserved: boolean; onReserve: () => void }) {
    const subtotal = RATE * count
    const taxes = TAX_PER_BED * count
    const cell = "absolute border-[length:--spacing(0.615)] border-[#8C8B8B] bg-white"
    const label = cn(CAP, TYPE.xxs, "absolute font-medium")
    const value = cn(CAP, TYPE.sm, "absolute font-medium")
    // Leading-trim goes on the row's spans: on a flex container it does nothing.
    const row = cn(TYPE.sm, "flex items-center justify-between font-medium [&>span]:[text-box:trim-both_cap_alphabetic]")

    return (
        <aside
            aria-label="Booking"
            className="relative h-501 w-319.5 shrink-0 rounded-[--spacing(14.75)] border-[length:--spacing(0.615)] border-[#CBCBCB] bg-white shadow-[0_0_calc(var(--spacing)*22.125)_rgba(0,0,0,0.2)]"
        >
            <p className="absolute top-29.5 left-29.25 flex items-end gap-5">
                <span className={cn(CAP, TYPE.xl, "font-medium")}>{rupees(RATE)}</span>
                <span className={cn(CAP, TYPE.md, "font-medium text-[#3B3B3B]")}>/ bed / month</span>
            </p>

            {/* Check-in · Contract of / Bed selected */}
            <span aria-hidden className={cn(cell, "top-67.75 left-29.5 h-41.75 w-130.25 rounded-tl-[--spacing(7.375)]")} />
            <span aria-hidden className={cn(cell, "top-67.75 left-159.75 h-41.75 w-130.25 rounded-tr-[--spacing(7.375)]")} />
            <span aria-hidden className={cn(cell, "top-109.5 left-29.5 h-39.75 w-260.5 rounded-b-[--spacing(7.375)]")} />
            <p className={cn(label, "top-75 left-36.75")}>CHECK-IN</p>
            <p className={cn(value, "top-91 left-36.75")}>26/ 12/ 2024</p>
            <p className={cn(label, "top-75 left-167.5")}>CONTRACT OF</p>
            <p className={cn(value, "top-91 left-167.5")}>11 months</p>
            <ContractInfo />
            <p className={cn(label, "top-117 left-37")}>BED SELECTED</p>
            <p className={cn(value, "top-133 left-36.75")} aria-live="polite">
                {count === 0 ? "No bed selected" : `${pad(count)} ${count === 1 ? "bed" : "beds"} selected`}
            </p>

            <div className="absolute top-164 left-29.25 flex w-260.5 flex-col gap-14.75 font-medium text-[#6C6C6C]">
                <p className={cn(CAP, TYPE.xs)}>I understand that,</p>
                <ul className={cn(TYPE.xs, "flex flex-col gap-12.25 pl-15")}>
                    <Term>
                        My booking cannot be <u>less than a month.</u>
                    </Term>
                    <Term>
                        When I decide to discontinue the stay, I need to notify from ‘profile’, <u>at least one month prior</u> my leave.
                    </Term>
                    <Term>
                        Incase, I decide to leave without any prior notice or informing, my <u>caution money will be confiscated</u>.
                    </Term>
                </ul>
            </div>

            <button
                type="button"
                onClick={onReserve}
                disabled={count === 0 && !reserved}
                aria-pressed={reserved}
                className={cn(
                    "absolute top-287 left-30 flex h-39.25 w-260 items-center justify-center gap-6 rounded-[--spacing(7.375)] transition-[background-color,color,scale] duration-300",
                    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black active:scale-[0.98]",
                    reserved ? "bg-black text-white" : "bg-[#FFC221] hover:bg-[#F5B400] disabled:bg-[#F2F2F2] disabled:text-[#9A9A9A]"
                )}
            >
                {reserved && (
                    <svg aria-hidden viewBox="0 0 24 24" className="size-14.75" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                        <path d="m6 12.5 4 4 8-9" />
                    </svg>
                )}
                <span className={cn(CAP, TYPE.md, "font-medium")}>{reserved ? "Reserved" : count === 0 ? "Select a bed" : "Reserve"}</span>
            </button>

            <div className="absolute top-348.5 left-29.5 flex w-261 flex-col gap-14.75">
                <p className={row}>
                    <span className="text-[#6C6C6C]">
                        {rupees(RATE)} x {count} {count === 1 ? "bed" : "beds"} x 1 month
                    </span>
                    <span>{rupees(subtotal)}</span>
                </p>
                <p className={row}>
                    <span className="text-[#6C6C6C]">Taxes</span>
                    <span>{rupees(taxes)}</span>
                </p>
                <p className={row}>
                    <span className="text-[#6C6C6C]">Discount of 10%</span>
                    <span aria-label="not yet set">—</span>
                </p>
            </div>
            <span aria-hidden className="absolute top-433.25 left-30 h-px w-260 bg-[#CBCBCB]" />
            <p className={cn(row, "absolute top-462.75 left-29.25 w-261")}>
                <span>Total Amount with taxes</span>
                <span>{rupees(subtotal + taxes)}</span>
            </p>
        </aside>
    )
}

// The info dot on "Contract of", and the black tooltip the design keeps
// hidden. It opens to the right, into the space beside the card, so it
// never covers the values. TODO(content): the tooltip's wording.
function ContractInfo() {
    const tipId = useId()
    return (
        <span className="group/info absolute top-75 left-268.25">
            <button
                type="button"
                aria-describedby={tipId}
                className="block size-14.75 rounded-full focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-black"
            >
                <svg aria-hidden viewBox="0 0 24 24" className="size-full">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 11v5" stroke="white" strokeWidth={2} strokeLinecap="round" />
                    <circle cx="12" cy="7.75" r="1.25" fill="white" />
                </svg>
                <span className="sr-only">About the contract</span>
            </button>
            <span
                id={tipId}
                role="tooltip"
                className={cn(
                    CAP,
                    TYPE.xxs,
                    "pointer-events-none absolute top-1/2 left-[calc(100%+var(--spacing)*10)] z-10 w-110 -translate-y-1/2 rounded-[--spacing(7.375)] bg-black px-7.5 py-9.75 font-medium text-white",
                    "invisible -translate-x-2 opacity-0 transition-[opacity,translate,visibility] duration-200 group-focus-within/info:visible group-focus-within/info:translate-x-0 group-focus-within/info:opacity-100 group-hover/info:visible group-hover/info:translate-x-0 group-hover/info:opacity-100"
                )}
            >
                Your stay is billed monthly for 11 months from check-in.
            </span>
        </span>
    )
}

function Term({ children }: { children: ReactNode }) {
    return <li className="relative leading-[1.32] [text-box:trim-both_cap_alphabetic] before:absolute before:-left-9 before:content-['•'] [&_u]:decoration-[#6C6C6C]/60 [&_u]:underline-offset-2">{children}</li>
}

function Feature({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
    return (
        <li className="group/feature grid grid-cols-[--spacing(22)_1fr] items-center gap-x-14.75 gap-y-4">
            <span aria-hidden className={cn("size-22 transition-transform motion-safe:group-hover/feature:-rotate-6", EASE)}>
                {icon}
            </span>
            <p className={cn(CAP, TYPE.md, "font-medium")}>{title}</p>
            <p className={cn(CAP, TYPE.sm, "col-start-2 text-[#808080]")}>{text}</p>
        </li>
    )
}

// ── Feature icons (vuesax "linear", redrawn) ───────────────────────────

const STROKE = { fill: "none", stroke: "currentColor", strokeWidth: 1.35, strokeLinecap: "round", strokeLinejoin: "round" } as const

function PeopleIcon() {
    return (
        <svg viewBox="0 0 24 24" className="size-full" {...STROKE}>
            <path d="M9.16 10.87c-.1-.01-.22-.01-.33 0a4.42 4.42 0 0 1-4.27-4.43C4.56 3.99 6.54 2 9 2a4.43 4.43 0 0 1 .16 8.87ZM16.41 4c1.94 0 3.5 1.57 3.5 3.5 0 1.89-1.5 3.43-3.37 3.5a1.13 1.13 0 0 0-.26 0" />
            <path d="M4.16 14.56c-2.42 1.62-2.42 4.26 0 5.87 2.75 1.84 7.26 1.84 10.01 0 2.42-1.62 2.42-4.26 0-5.87-2.74-1.83-7.25-1.83-10.01 0ZM18.34 20c.72-.15 1.4-.44 1.96-.87 1.56-1.17 1.56-3.1 0-4.27-.55-.42-1.22-.7-1.93-.86" />
        </svg>
    )
}

function MapIcon() {
    return (
        <svg viewBox="0 0 24 24" className="size-full" {...STROKE}>
            <path d="M9 22h6c5 0 7-2 7-7V9c0-5-2-7-7-7H9C4 2 2 4 2 9v6c0 5 2 7 7 7Z" />
            <path d="m21 20.5-7.5-7.5M3 20.5 10 13.5M6.2 8.8c.4-1.8 3-1.8 3.4 0 .25 1.06-.42 1.96-1 2.52a.84.84 0 0 1-1.17 0c-.6-.56-1.27-1.46-1.23-2.52Z" />
        </svg>
    )
}

function BoardIcon() {
    return (
        <svg viewBox="0 0 24 24" className="size-full" {...STROKE}>
            <path d="M21 7v10c0 3-1.79 4-4 4H9c-2.21 0-4-1-4-4V8.25C5 5 6.79 4 9 4c0 .62.25 1.18.66 1.59.41.41.97.66 1.59.66h3.5A2.25 2.25 0 0 0 17 4c2.21 0 4 1 4 3.25" />
            <path d="M17 4a2.25 2.25 0 0 1-2.25 2.25h-3.5A2.25 2.25 0 0 1 9 4a2.25 2.25 0 0 1 2.25-2.25h3.5c.62 0 1.18.25 1.59.66.41.41.66.97.66 1.59ZM9 13h4M9 17h8" />
        </svg>
    )
}
