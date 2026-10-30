"use client"

import { useRef, useState, type KeyboardEvent } from "react"
import Image from "next/image"
import { BatteryFullIcon, SearchIcon, ToggleRightIcon, WifiIcon } from "lucide-react"
import { DESIGNER_CONTENT } from "@/lib/content/designer"
import { cn } from "@/lib/utils"
import LiveClock from "@/components/Application/Website/LiveClock"
import MacFolder from "./MacFolder"

const { desktop } = DESIGNER_CONTENT
const MENUS = ["File", "Edit", "View", "Go", "Window", "Help"]

const clampPct = (value: number) => Math.min(92, Math.max(0, value))
// Half of a 79px folder frame on the 1225px-wide screen of the design.
const FOLDER_HALF_PCT = 3.22

// Section 3: "Wake up. It's show time." — a laptop desktop where every folder
// is a project. Selecting a folder (click, or arrow keys — it's a radio group)
// swaps the copy on the left; double-click / Enter opens its case study when
// it has a link. The laptop bleeds off the right edge like the design; on
// phones it sits below the copy, still cropped to its left half.
export default function ShowTime() {
    const projects = desktop.projects
    const [selectedId, setSelectedId] = useState(projects[0]?.id)
    const buttons = useRef<(HTMLButtonElement | null)[]>([])

    if (!projects.length) return null
    const selectedIndex = Math.max(0, projects.findIndex((project) => project.id === selectedId))
    const selected = projects[selectedIndex]

    const open = (href?: string) => {
        if (href) window.open(href, "_blank", "noopener,noreferrer")
    }

    const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, href?: string) => {
        const moves: Record<string, number> = {
            ArrowRight: selectedIndex + 1,
            ArrowDown: selectedIndex + 1,
            ArrowLeft: selectedIndex - 1,
            ArrowUp: selectedIndex - 1,
            Home: 0,
            End: projects.length - 1,
        }
        if (event.key in moves) {
            event.preventDefault()
            const next = (moves[event.key] + projects.length) % projects.length
            setSelectedId(projects[next].id)
            buttons.current[next]?.focus()
        } else if (event.key === "Enter") {
            open(href)
        }
    }

    return (
        <section aria-labelledby="showtime-title" className="relative mt-6 w-full overflow-hidden bg-pf-night sm:mt-[75px]">
            {/* Teal glow, top-left */}
            <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_70%_at_0%_0%,rgba(0,122,140,0.42)_0%,rgba(148,206,207,0.12)_45%,transparent_75%)]"
            />

            <div className="@container relative mx-auto w-full max-w-[1280px]">
                <div className="relative md:h-[56.25cqw]">
                    <div className="relative z-10 px-6 pt-12 sm:px-[50px] md:w-[44cqw] md:pt-[7.8cqw]">
                        <h2
                            id="showtime-title"
                            className="text-[clamp(2rem,4.04cqw,3.23rem)] leading-[1.15] font-normal tracking-[-0.05em] text-pf-mint"
                        >
                            {desktop.heading.map((line) => (
                                <span key={line} className="block">
                                    {line}
                                </span>
                            ))}
                        </h2>

                        <div aria-live="polite" key={selected.id} className="mt-10 animate-in fade-in-0 duration-300 md:mt-[clamp(28px,5.3cqw,68px)]">
                            <h3 className="text-xl font-medium tracking-[-0.015em] text-white">{selected.name}</h3>
                            <p className="mt-3 max-w-[440px] text-[15px] leading-[1.4] tracking-[-0.015em] text-white/60">
                                {selected.description || "Case study coming soon."}
                            </p>
                            {selected.href && (
                                <a
                                    href={selected.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="mt-4 inline-block text-sm text-pf-mint underline-offset-4 hover:underline"
                                >
                                    View case study ↗
                                </a>
                            )}
                        </div>
                    </div>

                    {/* Laptop: absolute on md+, below the copy on phones */}
                    <div className="relative mt-10 h-[92cqw] md:absolute md:inset-0 md:mt-0 md:h-auto">
                        <div className="absolute top-0 left-[6cqw] w-[170cqw] md:top-[7.8cqw] md:left-[47.8cqw] md:w-[95.7cqw]">
                            <div className="rounded-t-[1.6cqw] bg-[linear-gradient(180deg,#565656_0%,#222_100%)] p-[0.12cqw] shadow-[inset_0_0_0.4px_#989898]">
                                <div className="rounded-t-[1.5cqw] bg-[linear-gradient(229deg,#010101_2%,#060606_74%)] px-[1.7%] pt-[1.8%]">
                                    <div className="@container/screen relative aspect-[1182/785] overflow-hidden bg-[#031110]">
                                        <Wallpaper />
                                        <MenuBar />

                                        <div role="radiogroup" aria-label="Projects" className="absolute inset-0 top-[3%]">
                                            {projects.map((project, index) => {
                                                const isSelected = index === selectedIndex
                                                return (
                                                    <button
                                                        key={project.id}
                                                        ref={(node) => {
                                                            buttons.current[index] = node
                                                        }}
                                                        type="button"
                                                        role="radio"
                                                        aria-checked={isSelected}
                                                        tabIndex={isSelected ? 0 : -1}
                                                        onClick={() => setSelectedId(project.id)}
                                                        onDoubleClick={() => open(project.href)}
                                                        onKeyDown={(event) => onKeyDown(event, project.href)}
                                                        // Positions are the design's 79px folder frames (top-left);
                                                        // anchor on the icon's centre so long names can widen
                                                        // without moving the icon.
                                                        style={{ left: `calc(${clampPct(project.position.x)}% + ${FOLDER_HALF_PCT}%)`, top: `${clampPct(project.position.y)}%` }}
                                                        className="absolute flex w-[max(64px,10cqw)] -translate-x-1/2 flex-col items-center gap-[max(3px,0.6cqw)] rounded-md outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                                                    >
                                                        <MacFolder selected={isSelected} />
                                                        <span
                                                            className={cn(
                                                                "max-w-full rounded-[3px] px-[max(2px,0.3cqw)] text-center text-balance text-[max(10px,1.42cqw)] leading-[1.05] tracking-[-0.015em] break-words text-white",
                                                                isSelected ? "bg-pf-finder" : "[text-shadow:0_1px_2px_rgba(0,0,0,0.6)]"
                                                            )}
                                                        >
                                                            {project.name}
                                                        </span>
                                                    </button>
                                                )
                                            })}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}

// Wallpaper image when provided; otherwise drawn dark-teal waves.
function Wallpaper() {
    if (desktop.wallpaper) {
        return <Image src={desktop.wallpaper.src} alt="" fill sizes="(min-width: 768px) 96vw, 170vw" className="object-cover" />
    }
    return (
        <div
            aria-hidden
            className="absolute inset-0 bg-[radial-gradient(60%_42%_at_28%_34%,rgba(38,118,108,0.55),transparent_70%),radial-gradient(48%_36%_at_72%_68%,rgba(22,86,80,0.6),transparent_70%),radial-gradient(38%_30%_at_14%_82%,rgba(44,128,118,0.45),transparent_70%),repeating-radial-gradient(circle_at_0%_100%,rgba(255,255,255,0.03)_0_2px,transparent_2px_42px),linear-gradient(160deg,#0a2421,#031110_60%,#020a09)]"
        />
    )
}

// macOS menu bar (decorative). Sized in screen container units.
function MenuBar() {
    return (
        <div
            aria-hidden
            className="absolute inset-x-0 top-0 z-10 flex h-[max(16px,1.9cqw)] items-center justify-between bg-[rgba(79,79,79,0.2)] px-[1cqw] text-[max(8px,1.07cqw)] tracking-[-0.025em] text-white/90 backdrop-blur-xl [font-family:-apple-system,BlinkMacSystemFont,var(--font-geist-sans),sans-serif] [text-shadow:0_1.9px_3.8px_rgba(0,0,0,0.15)]"
        >
            <div className="flex items-center gap-[1.2cqw]">
                <svg viewBox="0 0 17 20" className="h-[1.2cqw] min-h-2 fill-white/90" aria-hidden>
                    <path d="M14.1 10.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.8-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9C3.5 4.8 1.9 5.8 1 7.4c-1.9 3.2-.5 8 1.3 10.6.9 1.3 1.9 2.7 3.3 2.6 1.3-.1 1.8-.8 3.4-.8 1.6 0 2 .8 3.4.8 1.4 0 2.3-1.3 3.2-2.6 1-1.5 1.4-2.9 1.4-3-.1 0-2.9-1.1-2.9-4.4zM11.5 3c.7-.9 1.2-2.1 1.1-3.3-1 0-2.3.7-3 1.6-.7.8-1.3 2-1.1 3.2 1.1.1 2.3-.6 3-1.5z" />
                </svg>
                <span className="font-bold">Finder</span>
                {MENUS.map((menu) => (
                    <span key={menu} className="font-medium">
                        {menu}
                    </span>
                ))}
            </div>
            <div className="flex items-center gap-[0.9cqw] font-medium">
                <BatteryFullIcon className="size-[1.4cqw] min-h-2.5 min-w-2.5" />
                <ToggleRightIcon className="size-[1.2cqw] min-h-2.5 min-w-2.5" />
                <SearchIcon className="size-[1.1cqw] min-h-2.5 min-w-2.5" />
                <WifiIcon className="size-[1.2cqw] min-h-2.5 min-w-2.5" />
                <LiveClock format="menuDate" fallback={desktop.menuDate} timeZone={DESIGNER_CONTENT.clock.timeZone} />
                <LiveClock format="menuTime" fallback={desktop.menuTime} timeZone={DESIGNER_CONTENT.clock.timeZone} className="tabular-nums" />
            </div>
        </div>
    )
}
