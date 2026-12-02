import { cn } from "@/lib/utils"

// Shown where a section's content (lib/content/*) hasn't been provided yet,
// so an unfinished section reads as intentional instead of broken. Remove the
// usage once real content lands.
const ContentPending = ({ label, className }: { label: string; className?: string }) => (
    <div
        className={cn(
            "pf-smooth flex min-h-44 items-center justify-center rounded-[28px] border border-dashed border-pf-line bg-pf-card/60 px-6 py-10 text-center text-base text-pf-muted sm:rounded-[40px]",
            className
        )}
    >
        {label}
    </div>
)

export default ContentPending
