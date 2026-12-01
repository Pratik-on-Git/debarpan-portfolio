import type { CSSProperties } from "react"

const DIGITS = Array.from({ length: 20 }, (_, index) => index % 10)

// Approximate advance of each glyph in em (Geist Medium, tight tracking).
// Only used to lay one gradient across the whole figure, which is soft
// enough that small errors never show — but an underestimate leaves the
// last glyph outside the gradient (unpainted), so wide glyphs ("K" in
// "3.7K", "+" in "250+") are listed rather than guessed.
const glyphWidth = (char: string) => {
    if (/\d/.test(char)) return 0.58
    if (/[A-Z]/.test(char)) return 0.66
    if (char === "%") return 0.86
    if (char === "+" || char === "~") return 0.62
    if (char === "." || char === "," || char === " ") return 0.28
    return 0.4
}

type RollingNumberProps = {
    value: string
    // Optional CSS gradient laid across the whole figure ("12", "30%"…).
    tint?: string
    className?: string
}

// A figure that rolls into place like an odometer when its `[data-reveal]`
// ancestor scrolls into view ("2019", "04"…). Each digit column turns
// through 0–9 once and settles on its digit, columns a beat apart. Other
// characters ("+", "%") stay put.
//
// The real value is in the DOM once, for assistive tech and copy/paste;
// the moving strips are decorative. Each column is sized by an invisible
// copy of its final digit, so proportional figures keep their natural
// spacing ("12" doesn't turn into "1 2"). Without JS or with reduced
// motion the strips simply rest on their digits.
//
// `tint`: gradient type can't be clipped through moving children, so each
// glyph paints its own slice of the one gradient (see `.pf-roll-tinted`).
export default function RollingNumber({ value, tint, className }: RollingNumberProps) {
    const chars = [...value]
    const offsets = chars.map((_, index) => chars.slice(0, index).reduce((sum, char) => sum + glyphWidth(char), 0))
    // 0.1em of slack on the right: the last digit's column is that much wider
    // than its advance (the clip padding in `.pf-roll-col`) and tight tracking
    // lets the glyph's ink run past the advance, so without it the gradient
    // ends before the glyph does and its right edge is cut flat ("450").
    const totalWidth = offsets.at(-1)! + glyphWidth(chars.at(-1)!) + 0.1
    const rootStyle = tint ? ({ ["--roll-gradient" as string]: tint, ["--num-w" as string]: `${totalWidth}em` } as CSSProperties) : undefined
    let column = 0

    return (
        <span className={className}>
            <span className="sr-only">{value}</span>
            <span aria-hidden className={tint ? "pf-roll-tinted" : undefined} style={rootStyle}>
                {chars.map((char, index) => {
                    const charX = { ["--char-x" as string]: `${offsets[index]}em` }
                    if (!/\d/.test(char)) {
                        return (
                            <span key={index} className="pf-roll-static pf-roll-ink" style={charX as CSSProperties}>
                                {char}
                            </span>
                        )
                    }
                    const style = { ...charX, ["--digit" as string]: Number(char), ["--col" as string]: column++ } as CSSProperties
                    return (
                        <span key={index} className="pf-roll-col" style={style}>
                            <span className="invisible">{char}</span>
                            <span className="pf-roll-strip pf-roll-ink">
                                {DIGITS.map((digit, slot) => (
                                    <span key={slot}>{digit}</span>
                                ))}
                            </span>
                        </span>
                    )
                })}
            </span>
        </span>
    )
}
