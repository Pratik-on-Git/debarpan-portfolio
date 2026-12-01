import RevealLines from "@/components/Application/Website/portfolio/RevealLines"
import RollingNumber from "@/components/Application/Website/portfolio/RollingNumber"
import { PAGE_FRAME, SECTION_BAND } from "@/components/Application/Website/portfolio/Section"
import { DISPLAY_TITLE, EYEBROW, SECTION_LEAD } from "@/components/Application/Website/portfolio/SectionHeader"
import SpotlightGroup from "@/components/Application/Website/portfolio/SpotlightGroup"
import type { CaseStudy } from "@/lib/content/projects"
import { revealDelay, STAGGER_MS } from "@/lib/motion"
import { cn } from "@/lib/utils"

// The design's figure gradient: #667CFF into #B5BFFC by half the width
// (darker blues on the light page — see --pf-type-figure in globals.css).
const FIGURE_TINT = "var(--pf-type-figure)"

// "Research" (local nav: Research): header, three 88px figures in 366px
// columns, then a quote card — 40px quote with its opening mark hung into
// the margin (Safari's hanging-punctuation, done by hand for everyone), and
// the source underneath. With `quote.align: "end"` (Flexworx) the quote runs
// ~1000px wide (where the design wraps it) on the template's 52px lines
// and the source sits flush right. A quote in another language (`lang`,
// Tata Tiscon's Hindi) carries its transliteration in a smaller line under
// it and runs the card's full 1050px, as designed (Geist has no
// Devanagari, so it falls back to the system face, which runs wider than
// the design's and can take a fourth line).
//
// Motion: figures roll into place like the home page's; the quote card fades
// up and carries the same cursor glow as the problem cards.
export default function ProjectResearch({ research }: { research: CaseStudy["research"] }) {
    const { quote } = research
    const alignEnd = quote.align === "end"
    return (
        <section id="process" aria-labelledby="research-title" className={cn(PAGE_FRAME, SECTION_BAND)}>
            <div className="flex max-w-[760px] flex-col gap-4 sm:gap-6">
                <p data-reveal="up" className={EYEBROW}>
                    {research.eyebrow}
                </p>
                <RevealLines id="research-title" lines={[research.title]} style={revealDelay(80)} className={DISPLAY_TITLE} />
                <p data-reveal="up" style={revealDelay(220)} className={cn(SECTION_LEAD, "text-pretty")}>
                    {research.lead}
                </p>
            </div>

            <dl className="mt-12 grid gap-10 sm:mt-16 sm:grid-cols-3">
                {research.findings.map((finding, index) => (
                    <div key={finding.label} data-reveal="up" style={revealDelay(index * STAGGER_MS)} className="flex flex-col-reverse justify-end gap-2">
                        <dt className="max-w-[300px] text-base leading-[1.45] tracking-[-0.015em] text-pf-muted sm:text-lg">{finding.label}</dt>
                        <dd className="text-[clamp(3.5rem,6.9vw,5.5rem)] leading-none font-medium tracking-[-0.045em]">
                            <RollingNumber value={finding.value} tint={FIGURE_TINT} />
                        </dd>
                    </div>
                ))}
            </dl>

            {/* The reveal and the spotlight both own `transition`, so they sit on different elements. */}
            <div data-reveal="up" className="mt-12 sm:mt-16">
                <SpotlightGroup>
                    <figure data-spotlight="" className="flex flex-col gap-7 rounded-3xl border border-pf-line bg-pf-card p-8 sm:p-12 lg:p-16">
                        <blockquote className={cn("text-[clamp(1.625rem,3.1vw,2.5rem)] tracking-[-0.025em] text-pretty text-pf-ink", alignEnd ? cn(!quote.lang && "max-w-[1000px]", "leading-[1.3]") : "max-w-[900px] leading-[1.18]")}>
                            <p lang={quote.lang}>
                                {/* Opening mark hung into the padding, so the text edge stays straight. */}
                                <span aria-hidden className="-ml-[0.33em]">
                                    “
                                </span>
                                {quote.text}
                                <span aria-hidden>”</span>
                            </p>
                            {quote.translation && (
                                <p lang={quote.lang ? `${quote.lang}-Latn` : undefined} className="mt-7 text-base leading-[1.28] tracking-[-0.015em] text-pf-muted sm:text-lg">
                                    {quote.translation}
                                </p>
                            )}
                        </blockquote>
                        <figcaption className={cn("text-base leading-[1.45] tracking-[-0.015em] text-pf-muted sm:text-lg", alignEnd && "text-right")}>{quote.source}</figcaption>
                    </figure>
                </SpotlightGroup>
            </div>
        </section>
    )
}
