import type { Metadata } from "next"
import { Suspense } from "react"
import ContactForm from "@/components/Application/Website/contact/ContactForm"
import { Skeleton } from "@/components/ui/skeleton"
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
        <section className="mx-auto grid w-full max-w-6xl gap-12 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
            <div>
                <p className="mb-5 font-mono text-xs uppercase tracking-[0.25em] text-muted-foreground">Contact</p>
                <h1 className="text-5xl font-semibold tracking-tight text-balance sm:text-6xl">Let&apos;s talk.</h1>
                <p className="mt-6 text-lg text-pretty text-muted-foreground">
                    Design projects, features, bookings or collaborations — send a message and you&apos;ll get a reply by email.
                </p>
                <div className="mt-10">
                    <h2 className="text-sm font-semibold">Helpful to include</h2>
                    <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                        {TIPS.map((tip) => (
                            <li key={tip} className="flex gap-2">
                                <span aria-hidden>—</span>
                                {tip}
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            <Suspense fallback={<Skeleton className="h-[34rem] w-full rounded-2xl" />}>
                <ContactForm />
            </Suspense>
        </section>
    )
}
