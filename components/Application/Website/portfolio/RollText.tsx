import type { CSSProperties } from "react"

// Nav text whose letters roll one after another on hover (see `.pf-letters`
// in app/globals.css): each letter slides up out of its own mask and the same
// letter follows from below, the next letter a beat later, so the word turns
// over as a left-to-right wave. `PillLabel` is the whole-label version for
// buttons; this one is for plain nav links.
//
// It must be the direct child of the <a>/<button> it belongs to, because the
// hover/focus state is read from that parent. Plain strings only. Screen
// readers get the label once, whole, from the `sr-only` copy; the per-letter
// spans are hidden from them.
export default function RollText({ children }: { children: string }) {
    return (
        <>
            <span className="sr-only">{children}</span>
            <span aria-hidden className="pf-letters">
                {Array.from(children).map((char, index) => (
                    <span key={index} className="pf-letter" style={{ "--i": index } as CSSProperties}>
                        <span data-char={char}>{char}</span>
                    </span>
                ))}
            </span>
        </>
    )
}
