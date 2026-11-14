"use client"

import { useState, type CSSProperties, type ReactNode } from "react"
import SectionHeader from "@/components/Application/Website/portfolio/SectionHeader"
import { PAGE_FRAME } from "@/components/Application/Website/portfolio/Section"
import { DESIGNER_CONTENT } from "@/lib/content/designer"
import { cn } from "@/lib/utils"
import ProfileScreen from "./ProfileScreen"

const { anatomy } = DESIGNER_CONTENT

// Design px on the 1180 × 930 stage → container units of the stage.
const cqw = (px: number) => `${(px / 11.8).toFixed(3)}cqw`
// Design px on a 440 × 310 plane → container units of the plane.
const p = (px: number) => `${(px / 4.4).toFixed(3)}cqw`

// Isometric projection of the design (matrix 0.87, 0.5, −0.87, 0.5): a
// 440 × 310 plane becomes a 649 × 375 diamond.
const ISO = "translate(-50%, -50%) matrix(0.866, 0.5, -0.866, 0.5, 0, 0)"
// Each layer sits 135px below the one above it; the stack spans 780px.
const LAYER_STEP = 135
const STACK_H = 780

// Section 4 ("Under the surface"): the profile app exploded into four
// isometric layers — Interface, Type and colour, Structure, Grid — with
// numbered labels and leader lines on the left. Hovering a label (or a
// layer) lifts that layer and lights up its edge. Purely visual: the labels
// carry the meaning, the stack is aria-hidden.
//
// From lg the composition is the design's (positions in cqw of the stage);
// below lg the stack fills the stage and the labels follow as a list.
export default function Anatomy() {
    const [active, setActive] = useState<string | null>(null)
    const layers = anatomy.layers

    return (
        <section aria-labelledby="anatomy-title" className="pt-24 sm:pt-32 lg:pt-40">
            <div className={PAGE_FRAME}>
                <SectionHeader id="anatomy-title" eyebrow={anatomy.eyebrow} title={anatomy.title} description={anatomy.intro} />

                <div className="@container relative isolate mt-10 overflow-hidden rounded-[28px] border border-pf-line bg-pf-stage px-6 py-10 sm:mt-16 sm:rounded-[50px] lg:aspect-1180/930 lg:p-0">
                    {/* Blue → violet glow behind the stack */}
                    <div
                        aria-hidden
                        className="absolute inset-0 -z-10 bg-[radial-gradient(70%_28%_at_50%_22%,rgba(118,104,255,0.34)_0%,rgba(136,91,255,0.12)_50%,transparent_80%)] lg:bg-[radial-gradient(38%_42%_at_72%_58%,rgba(118,104,255,0.34)_0%,rgba(136,91,255,0.12)_50%,transparent_80%)]"
                    />

                    {/* The stack: 649 × 780 at (502, 90) on the stage */}
                    <div
                        aria-hidden
                        className="relative mx-auto aspect-649/780 w-full max-w-[560px] lg:absolute lg:top-(--stack-top) lg:left-(--stack-left) lg:w-(--stack-w) lg:max-w-none"
                        style={{ "--stack-left": cqw(502), "--stack-top": cqw(90), "--stack-w": cqw(649) } as CSSProperties}
                    >
                        {/* Painted bottom-up so the Interface layer ends up on top. */}
                        {[...layers].reverse().map((layer) => {
                            const index = layers.indexOf(layer)
                            return (
                                <div
                                    key={layer.id}
                                    onMouseEnter={() => setActive(layer.id)}
                                    onMouseLeave={() => setActive(null)}
                                    className={cn(
                                        "absolute inset-x-0 aspect-649/375 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
                                        active === layer.id && "-translate-y-[4%]"
                                    )}
                                    style={{ top: `${((index * LAYER_STEP) / STACK_H) * 100}%` }}
                                >
                                    <Plane id={layer.id} lit={active === layer.id} />
                                </div>
                            )
                        })}
                    </div>

                    {/* Labels with leader lines (lg+); a numbered list below lg */}
                    <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:mt-0 lg:block">
                        {layers.map((layer, index) => {
                            const lit = active === layer.id
                            return (
                                <li
                                    key={layer.id}
                                    onMouseEnter={() => setActive(layer.id)}
                                    onMouseLeave={() => setActive(null)}
                                    // Label boxes are 440 × 130 at (64, 190 + 135n) on the stage.
                                    className="relative lg:absolute lg:top-(--y) lg:left-(--x) lg:h-(--h) lg:w-(--w)"
                                    style={{ "--x": cqw(64), "--y": cqw(190 + index * LAYER_STEP), "--w": cqw(440), "--h": cqw(130) } as CSSProperties}
                                >
                                    <LabelBody number={index + 1} title={layer.title} text={layer.text} lit={lit} />
                                </li>
                            )
                        })}
                    </ol>
                </div>
            </div>
        </section>
    )
}

function LabelBody({ number, title, text, lit }: { number: number; title: string; text: string; lit: boolean }) {
    return (
        <>
            <div className="flex flex-col gap-1.5 lg:gap-[0.51cqw]">
                <span className="text-base leading-[1.45] font-medium text-pf-lilac lg:text-[max(13px,1.356cqw)]">{String(number).padStart(2, "0")}</span>
                <span className={cn("text-[26px] leading-[1.25] font-medium tracking-[-0.02em] transition-colors lg:text-[max(20px,2.373cqw)]", lit ? "text-pf-lilac" : "text-pf-ink")}>
                    {title}
                </span>
                <span className="text-[15px] leading-[1.45] text-pf-muted lg:text-[max(12.5px,1.271cqw)]">{text}</span>
            </div>
            {/* Leader + anchor, touching the layer's left corner */}
            <span
                aria-hidden
                className={cn("absolute hidden h-px transition-colors lg:block", lit ? "bg-pf-lilac/70" : "bg-pf-edge")}
                style={{ left: cqw(270), top: cqw(55), width: cqw(164) }}
            />
            <span
                aria-hidden
                className={cn("absolute hidden rounded-full bg-pf-lilac transition-transform lg:block", lit && "scale-150")}
                style={{ left: cqw(430), top: cqw(51), width: cqw(8), height: cqw(8) }}
            />
        </>
    )
}

// One 440 × 310 plane, projected. Its contents are laid out in plane space
// (cqw of the plane), so they tilt with it.
function Plane({ id, lit }: { id: string; lit: boolean }) {
    const styles: Record<string, string> = {
        interface: "bg-black border-[rgba(188,192,255,0.5)]",
        type: "bg-[rgba(23,23,23,0.92)] border-[rgba(188,192,255,0.3)]",
        structure: "bg-[rgba(19,19,19,0.92)] border-[rgba(188,192,255,0.3)]",
        grid: "bg-[rgba(14,16,36,0.92)] border-[rgba(188,192,255,0.6)]",
    }
    const contents: Record<string, ReactNode> = {
        interface: <ProfileScreen variant="fixed" decorative portraitSizes="96px" />,
        type: <TypeLayer />,
        structure: <StructureLayer />,
        grid: <GridLayer />,
    }

    return (
        <div
            className={cn(
                "@container absolute top-1/2 left-1/2 h-[82.67%] w-[67.8%] overflow-hidden rounded-[3.64cqw] border shadow-[0_36px_60px_rgba(0,0,0,0.55)] transition-[border-color,box-shadow] duration-500",
                styles[id],
                lit && "border-pf-lilac shadow-[0_36px_60px_rgba(0,0,0,0.55),0_0_40px_rgba(136,91,255,0.35)]"
            )}
            style={{ transform: ISO }}
        >
            {contents[id]}
        </div>
    )
}

const Box = ({ x, y, w, h, className }: { x: number; y: number; w: number; h: number; className?: string }) => (
    <span className={cn("absolute", className)} style={{ left: p(x), top: p(y), width: p(w), height: p(h) }} />
)

function TypeLayer() {
    const swatches = ["bg-black", "bg-pf-card", "bg-pf-ink", "bg-pf-lilac", "bg-[linear-gradient(90deg,#667cff_0%,#885bff_65%)]"]
    return (
        <>
            <span className="absolute font-medium tracking-[-0.05em] text-pf-ink" style={{ left: p(20), top: p(14), fontSize: p(96), lineHeight: 1 }}>
                Aa
            </span>
            <Box x={160} y={36} w={220} h={12} className="rounded-full bg-pf-ink" />
            <Box x={160} y={58} w={160} h={12} className="rounded-full bg-pf-subtle" />
            <Box x={160} y={80} w={190} h={12} className="rounded-full bg-pf-subtle" />
            {swatches.map((swatch, index) => (
                <Box key={swatch} x={24 + index * 82} y={190} w={60} h={60} className={cn("rounded-full border border-pf-edge", swatch)} />
            ))}
        </>
    )
}

function StructureLayer() {
    const outline = "border border-[rgba(142,142,147,0.8)]"
    return (
        <>
            <Box x={20} y={20} w={90} h={96} className={cn(outline, "rounded-[1.8cqw]")} />
            <Box x={126} y={24} w={180} h={26} className={cn(outline, "rounded-[1.8cqw]")} />
            <Box x={126} y={62} w={240} h={14} className={cn(outline, "rounded-[1.8cqw]")} />
            <Box x={126} y={86} w={120} h={14} className={cn(outline, "rounded-[1.8cqw]")} />
            <Box x={20} y={134} w={400} h={154} className={cn(outline, "rounded-[2.7cqw]")} />
            {[40, 165, 290].map((x) => (
                <Box key={x} x={x} y={156} w={110} h={110} className={cn(outline, "rounded-[1.8cqw]")} />
            ))}
        </>
    )
}

function GridLayer() {
    return (
        <>
            {Array.from({ length: 8 }, (_, index) => (
                <Box key={index} x={20 + index * 51.25} y={20} w={41.25} h={270} className="rounded-[0.9cqw] bg-[rgba(188,192,255,0.16)]" />
            ))}
        </>
    )
}
