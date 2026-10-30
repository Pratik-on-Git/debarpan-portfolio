import { cn } from "@/lib/utils"

// macOS folder icon in CSS (back sheet with tab, glossy front, embossed
// glyph), sized in container units of the laptop screen (@container/screen).
export default function MacFolder({ selected }: { selected: boolean }) {
    return (
        <span
            className={cn(
                "flex items-center justify-center rounded-[max(4px,0.65cqw)] border p-[max(4px,0.65cqw)] transition-colors",
                selected ? "border-[#4d4d4d] bg-black/[0.32]" : "border-transparent"
            )}
        >
            <span className="relative block aspect-[58.75/49.37] w-[max(30px,4.8cqw)] drop-shadow-[0_1px_2px_rgba(0,0,0,0.35)]">
                {/* Back with tab */}
                <span className="absolute inset-x-0 top-[6%] bottom-0 rounded-[8%] bg-[linear-gradient(180deg,#57addb_0%,#098dd6_23%)]" />
                <span className="absolute top-0 left-0 h-[16%] w-[42%] rounded-t-[30%] bg-[#57addb]" />
                {/* Front */}
                <span className="absolute inset-x-0 top-[17%] bottom-0 rounded-[8%] bg-[linear-gradient(180deg,#73d7ff_0%,#6bcbf3_100%)] shadow-[0_-1px_4px_rgba(0,132,205,0.5),inset_0_-2px_8px_rgba(12,112,168,0.3)]">
                    <span className="absolute inset-x-0 bottom-[10%] h-px bg-white/10" />
                    <span className="absolute inset-x-0 bottom-[6%] h-px bg-white/10" />
                    {/* Glyph */}
                    <span className="absolute top-1/2 left-1/2 block size-[34%] -translate-x-1/2 -translate-y-[40%] rotate-45 rounded-[22%] bg-[#3fabe6] shadow-[0_0.5px_0_rgba(255,255,255,0.25)]" />
                </span>
            </span>
        </span>
    )
}
