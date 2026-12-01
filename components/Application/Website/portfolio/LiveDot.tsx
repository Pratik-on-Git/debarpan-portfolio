import { cn } from "@/lib/utils"

// The design's green "live" dot (#58D0A2) with a soft ring breathing out of
// it every few seconds. Sized in em, so it follows the text it sits beside:
// 0.245em is the 21.5px dot beside the home page's 88px "12 Projects Live";
// the case study's "Live •" uses a smaller one.
export default function LiveDot({ className }: { className?: string }) {
    return (
        <span aria-hidden className={cn("relative inline-flex size-[0.245em] shrink-0", className)}>
            <span className="pf-live-ring absolute inset-0 rounded-full bg-pf-live" />
            <span className="relative size-full rounded-full bg-pf-live" />
        </span>
    )
}
