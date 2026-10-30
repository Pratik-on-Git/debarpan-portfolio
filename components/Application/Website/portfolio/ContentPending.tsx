import { cn } from "@/lib/utils"

// Shown where a section's content (lib/content/*) hasn't been provided yet,
// so an unfinished section reads as intentional instead of broken. Remove the
// usage once real content lands.
const ContentPending = ({ label, className }: { label: string; className?: string }) => (
    <div
        className={cn(
            "flex min-h-40 items-center justify-center rounded-2xl border border-dashed border-border px-6 py-10 text-center text-sm text-muted-foreground",
            className
        )}
    >
        {label}
    </div>
)

export default ContentPending
