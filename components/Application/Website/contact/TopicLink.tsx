"use client"

import type { ReactNode } from "react"
import type { InquiryType } from "@/lib/leadConfig"
import { cn } from "@/lib/utils"

// Fired on window; ContactForm listens and selects the topic.
export const TOPIC_EVENT = "pf:select-topic"

// "Enquire ›" on a "Pick what fits." card: a plain same-page anchor (Lenis
// glides to the form) that also tells the form which topic to pre-select,
// so the visitor lands on a form already pointed at what they picked.
export default function TopicLink({ topic, className, children }: { topic?: InquiryType; className?: string; children: ReactNode }) {
    return (
        <a
            href="#enquiry"
            onClick={() => {
                if (topic) window.dispatchEvent(new CustomEvent<InquiryType>(TOPIC_EVENT, { detail: topic }))
            }}
            className={cn("group/chev inline-flex items-center gap-1 text-lg tracking-[-0.015em] text-pf-lilac hover:underline hover:underline-offset-4", className)}
        >
            {children}
            <span aria-hidden className="transition-transform duration-300 ease-(--ease-pf) group-hover/chev:translate-x-0.5">
                ›
            </span>
        </a>
    )
}
