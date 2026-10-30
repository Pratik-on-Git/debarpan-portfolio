import LiveClock from "@/components/Application/Website/LiveClock"
import { DESIGNER_CONTENT } from "@/lib/content/designer"

// The mock-up's status bar: the live time above a ring with a Wi-Fi glyph and
// four signal dots along its lower arc. Decorative only (aria-hidden).
// `time` is the design's static value, shown until the live clock starts.
export default function StatusCluster({ time }: { time: string }) {
    return (
        <div aria-hidden className="flex flex-col items-center gap-1.5">
            <LiveClock format="status" fallback={time} timeZone={DESIGNER_CONTENT.clock.timeZone} className="text-[15px] font-bold tracking-[0.03em] tabular-nums" />
            <svg viewBox="0 0 42 42" className="size-[clamp(30px,3.6cqw,42px)]">
                {/* Ring, open at the bottom where the dots sit */}
                <path d="M9.6 33.4 A17.5 17.5 0 1 1 32.4 33.4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                {/* Wi-Fi */}
                <path d="M13.2 16.6a11 11 0 0 1 15.6 0" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
                <path d="M16.3 19.8a6.6 6.6 0 0 1 9.4 0" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
                <circle cx="21" cy="23.6" r="1.9" fill="currentColor" />
                {/* Signal dots */}
                {[
                    [10.2, 36.2],
                    [17.2, 39.2],
                    [24.8, 39.2],
                    [31.8, 36.2],
                ].map(([cx, cy]) => (
                    <circle key={cx} cx={cx} cy={cy} r="2.25" fill="currentColor" />
                ))}
            </svg>
        </div>
    )
}
