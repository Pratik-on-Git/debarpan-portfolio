import type { Metadata } from "next"
import { Suspense } from "react"
import ContactForm from "@/components/Application/Website/contact/ContactForm"
import { PAGE_FRAME } from "@/components/Application/Website/portfolio/Section"
import { Skeleton } from "@/components/ui/skeleton"
import { SITE } from "@/lib/site"
import { cn } from "@/lib/utils"
import { WEBSITE_CONTACT } from "@/routes/WebsiteRoute"

const TITLE = "Contact"
const DESCRIPTION = "Design projects, features, shows and collaborations — send a message and get a reply by email."

export const metadata: Metadata = {
    title: TITLE,
    description: DESCRIPTION,
    alternates: { canonical: WEBSITE_CONTACT },
    openGraph: { title: TITLE, description: DESCRIPTION, url: WEBSITE_CONTACT },
}

const TIPS = [
    "What you need — a brand, a visual, a verse, a show.",
    "When you need it by, and where (for shows).",
    "A budget range, if you have one.",
    "Links to references or your current work.",
]

// The page shell is static; the form reads ?for= on the client, so it sits
// behind Suspense (required for useSearchParams under Cache Components).
export default function ContactPage() {
    return (
        <section className={cn(PAGE_FRAME, "grid gap-12 pt-10 pb-24 sm:pt-20 sm:pb-32 lg:grid-cols-[1fr_1.35fr] lg:gap-16 lg:pt-24")}>
            <div>
                <p className="mb-5 text-lg leading-[1.45] font-medium tracking-[-0.015em] text-pf-lilac sm:text-xl">Contact</p>
                <h1 className="text-[clamp(2.75rem,6vw,4.75rem)] leading-[1.02] font-medium tracking-[-0.04em] text-pf-ink">
                    Let&apos;s <span className="pf-text-gradient">talk.</span>
                </h1>
                <p className="mt-6 text-[clamp(1.125rem,1.9vw,1.5rem)] leading-[1.25] tracking-[-0.015em] text-pretty text-pf-muted">
                    Design projects, features, bookings or collaborations — send a message and you&apos;ll get a reply by email.
                </p>
                <div className="mt-10">
                    <h2 className="text-base font-medium text-pf-ink">Helpful to include</h2>
                    <ul className="mt-4 space-y-3 text-base text-pf-muted">
                        {TIPS.map((tip) => (
                            <li key={tip} className="flex gap-3">
                                <span aria-hidden className="text-pf-lilac">
                                    —
                                </span>
                                {tip}
                            </li>
                        ))}
                    </ul>
                </div>
                <p className="mt-10 text-base text-pf-muted">
                    Prefer email?{" "}
                    <a href={`mailto:${SITE.email}`} className="text-pf-lilac underline-offset-4 hover:underline">
                        {SITE.email}
                    </a>
                </p>
            </div>

            <Suspense fallback={<Skeleton className="h-[38rem] w-full rounded-[40px]" />}>
                <ContactForm />
            </Suspense>
        </section>
    )
}
