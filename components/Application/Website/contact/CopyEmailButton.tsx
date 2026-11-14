"use client"

import { useEffect, useState } from "react"
import { pillClassName } from "@/components/Application/Website/portfolio/Pill"
import { cn } from "@/lib/utils"

// "Copy" ghost pill beside "Write an email". Confirms in place ("Copied")
// rather than with a toast, and announces it politely to screen readers.
// Without clipboard access (insecure context, permission denied) it says so.
export default function CopyEmailButton({ email, label, className }: { email: string; label: string; className?: string }) {
    const [state, setState] = useState<"idle" | "copied" | "failed">("idle")

    useEffect(() => {
        if (state === "idle") return
        const timer = setTimeout(() => setState("idle"), 2000)
        return () => clearTimeout(timer)
    }, [state])

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(email)
            setState("copied")
        } catch {
            setState("failed")
        }
    }

    return (
        <button type="button" onClick={copy} className={pillClassName({ variant: "ghost", className: cn("px-6 sm:px-10", className) })}>
            <span aria-live="polite">{state === "copied" ? "Copied" : state === "failed" ? "Select to copy" : label}</span>
            <span className="sr-only"> {email}</span>
        </button>
    )
}
