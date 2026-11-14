import Link from "next/link"
import { WEBSITE_CONTACT, WEBSITE_DESIGNER, WEBSITE_RAPPER } from "@/routes/WebsiteRoute"
import { pillClassName } from "./Pill"
import { PAGE_FRAME } from "./Section"

export default function NotFoundContent() {
    return (
        <section className={`${PAGE_FRAME} flex flex-col items-start py-24 sm:py-36`}>
            <p className="text-xl leading-[1.45] font-medium tracking-[-0.015em] text-pf-lilac">404</p>
            <h1 className="mt-4 text-[clamp(2.75rem,6vw,4.75rem)] leading-[1.02] font-medium tracking-[-0.04em] text-pf-ink">
                This page doesn&apos;t <span className="pf-text-gradient">exist.</span>
            </h1>
            <p className="mt-6 max-w-lg text-[clamp(1.125rem,1.9vw,1.5rem)] leading-[1.25] tracking-[-0.015em] text-pf-muted">It may have moved. Try one of these instead.</p>
            <div className="mt-10 flex flex-wrap gap-4">
                <Link href={WEBSITE_DESIGNER} className={pillClassName()}>
                    Designer
                </Link>
                <Link href={WEBSITE_RAPPER} className={pillClassName({ variant: "ghost" })}>
                    Rapper
                </Link>
                <Link href={WEBSITE_CONTACT} className={pillClassName({ variant: "ghost" })}>
                    Contact
                </Link>
            </div>
        </section>
    )
}
