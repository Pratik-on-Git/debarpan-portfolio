import type { CSSProperties } from "react"

const DIGITS = Array.from({ length: 20 }, (_, index) => index % 10)

// A figure that rolls into place like an odometer when its `[data-reveal]`
// ancestor scrolls into view ("2019", "04"…). Each digit column turns
// through 0–9 once and settles on its digit, columns a beat apart. Other
// characters ("+", ",") stay put.
//
// The real value is in the DOM once, for assistive tech and copy/paste;
// the moving strips are decorative. Each column is sized by an invisible
// copy of its final digit, so proportional figures keep their natural
// spacing ("12" doesn't turn into "1 2"). Without JS or with reduced
// motion the strips simply rest on their digits.
export default function RollingNumber({ value, className }: { value: string; className?: string }) {
    let column = 0
    return (
        <span className={className}>
            <span className="sr-only">{value}</span>
            <span aria-hidden>
                {[...value].map((char, index) => {
                    if (!/\d/.test(char)) return <span key={index}>{char}</span>
                    const style = { ["--digit" as string]: Number(char), ["--col" as string]: column++ } as CSSProperties
                    return (
                        <span key={index} className="pf-roll-col" style={style}>
                            <span className="invisible">{char}</span>
                            <span className="pf-roll-strip">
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
