import Link from "next/link"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { LeadSource } from "@/lib/leadConfig"
import { WEBSITE_CONTACT_FOR } from "@/routes/WebsiteRoute"
import Section from "./Section"

// Closing band on each portfolio page. Links to the contact form with the
// page as source, so the right inquiry type is pre-selected.
const ContactCta = ({ source, title, lead, label }: { source: LeadSource; title: string; lead: string; label: string }) => (
    <Section tone="inverse">
        <div className="flex flex-col items-start gap-8 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
                <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-5xl">{title}</h2>
                <p className="mt-4 text-base text-background/70 sm:text-lg">{lead}</p>
            </div>
            <Link
                href={WEBSITE_CONTACT_FOR(source)}
                className={cn(buttonVariants({ variant: "secondary", size: "lg" }), "h-12 shrink-0 rounded-full px-7 text-base")}
            >
                {label}
            </Link>
        </div>
    </Section>
)

export default ContactCta
