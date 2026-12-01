"use client"

import Image from "next/image"
import { cn } from "@/lib/utils"
import { ArrowCircle, CAP, DIR, EASE, HAIRLINE, HALO, PROPERTIES, PropertyGrid, SearchBar, SiteFooter, SiteHeader, SiteRoot, TYPE, type OpenTab, type Property } from "./site"

// The Urban Guest Air Beds page (Figma "AIR BED", 1180 × 1953) — see
// site.tsx for the scale and the shared pieces. Header · the search bar on
// its own grey band (147px, halo) · three shelves of four properties with
// the three quick-link cards between the first two · 54px · footer.
//
// The shelves span 1057px (57.5px in from each side of the 1172px page,
// the design's 61.46px on its 1180px frame); the quick links are 6px wider
// on each side, as drawn.
//
// Live parts on top of the static design: the shared header, account menu,
// hover states and card → Air Beds Info (site.tsx); a shelf title nudges
// its arrow on hover; a quick-link card lifts, its icon tips, and its
// "Browse homes" pill turns black and lets out the arrow the design keeps
// hidden; the logo leads back to the home page.

type Shelf = { title: string; arrow: "lg" | "sm"; properties: Property[] }
const SHELVES: Shelf[] = [
    { title: "Guest rooms for rent", arrow: "lg", properties: [PROPERTIES.koregaonPark, PROPERTIES.wagoli, PROPERTIES.deccanGymkhana, PROPERTIES.hinjawadi] },
    { title: "Be part of a family", arrow: "sm", properties: [PROPERTIES.vimanNagar, PROPERTIES.baner, PROPERTIES.hadapsar, PROPERTIES.aundh] },
    { title: "Perfect for professionals", arrow: "sm", properties: [PROPERTIES.balewadi, PROPERTIES.wakad, PROPERTIES.kharadi, PROPERTIES.kalyaniNagar] },
]

const QUICK_LINKS = [
    { label: "Explore homes with ammenities", icon: "washer" },
    { label: "Explore homes with food facilities", icon: "chef-hat" },
    { label: "Move to ready homes", icon: "key" },
]

export default function UrbanGuestAirBeds({ onOpenTab }: { onOpenTab?: OpenTab }) {
    const [rent, ...rest] = SHELVES

    return (
        <SiteRoot>
            <SiteHeader onHome={onOpenTab && (() => onOpenTab("home"))} />

            <div className="flex w-full justify-center border-b-[length:--spacing(0.615)] border-[#E0E0E0] bg-[#FAFAFA] py-46">
                <SearchBar raised />
            </div>

            <div className="flex w-full flex-col gap-61.5 px-57.5 py-46">
                <ShelfRow shelf={rent} onOpenTab={onOpenTab} />
                <QuickLinks />
                {rest.map((shelf) => (
                    <ShelfRow key={shelf.title} shelf={shelf} onOpenTab={onOpenTab} />
                ))}
            </div>

            <SiteFooter onOpenTab={onOpenTab} current="air-beds" className="mt-54" />
        </SiteRoot>
    )
}

function ShelfRow({ shelf, onOpenTab }: { shelf: Shelf; onOpenTab?: OpenTab }) {
    return (
        <section aria-label={shelf.title} className="flex flex-col gap-14.75">
            <h3 className="group/shelf flex w-fit items-center gap-9.75">
                <span className={cn(CAP, TYPE.md, "font-medium")}>{shelf.title}</span>
                <ArrowCircle className={cn("transition-transform motion-safe:group-hover/shelf:translate-x-3", EASE, shelf.arrow === "lg" ? "size-14.75" : "size-9")} />
            </h3>
            <PropertyGrid label={shelf.title} properties={shelf.properties} onOpenTab={onOpenTab} />
        </section>
    )
}

// Three white cards on the design's halo, sharing the row equally.
function QuickLinks() {
    return (
        <ul aria-label="Browse by need" className="-mx-6.25 flex gap-14.75">
            {QUICK_LINKS.map((link) => (
                <li
                    key={link.icon}
                    className={cn(
                        "group/quick flex h-62 flex-1 items-center justify-between rounded-[--spacing(14.75)] border-[#E0E0E0] bg-white py-7.5 pr-14.75 pl-7.5 transition-[translate,box-shadow]",
                        "hover:shadow-[0_calc(var(--spacing)*10)_calc(var(--spacing)*36.875)_rgba(0,0,0,0.14)] motion-safe:hover:-translate-y-2",
                        HAIRLINE,
                        HALO,
                        EASE
                    )}
                >
                    <span className="flex items-center gap-9.75">
                        <Image
                            src={`${DIR}/${link.icon}.webp`}
                            alt=""
                            width={46}
                            height={46}
                            className={cn("size-46 transition-transform motion-safe:group-hover/quick:scale-110 motion-safe:group-hover/quick:-rotate-6", EASE)}
                        />
                        <span className={cn(CAP, TYPE.xs, "font-medium whitespace-nowrap")}>{link.label}</span>
                    </span>
                    <span className="flex h-20.75 items-center rounded-full bg-[#F2F2F2] px-7.5 transition-colors duration-300 group-hover/quick:bg-black group-hover/quick:text-white">
                        <span className={cn(CAP, TYPE.xxs, "font-medium whitespace-nowrap")}>Browse homes</span>
                        {/* The design's hidden "arrow-circle-right", let out on hover. */}
                        <span className={cn("grid grid-cols-[0fr] transition-[grid-template-columns,margin] group-hover/quick:ml-5 group-hover/quick:grid-cols-[1fr]", EASE)}>
                            <span className="overflow-hidden">
                                <ArrowCircle className="size-11" arrowClassName="group-hover/quick:stroke-black" />
                            </span>
                        </span>
                    </span>
                </li>
            ))}
        </ul>
    )
}
