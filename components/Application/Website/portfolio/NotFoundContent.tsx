import Link from "next/link"
import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { WEBSITE_CONTACT, WEBSITE_DESIGNER, WEBSITE_RAPPER } from "@/routes/WebsiteRoute"

export default function NotFoundContent() {
    return (
        <section className="mx-auto flex w-full max-w-6xl flex-col items-start px-5 py-24 sm:px-8 sm:py-32">
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-muted-foreground">404</p>
            <h1 className="mt-4 text-5xl font-semibold tracking-tight sm:text-6xl">This page doesn&apos;t exist.</h1>
            <p className="mt-4 max-w-lg text-lg text-muted-foreground">It may have moved. Try one of these instead.</p>
            <div className="mt-8 flex flex-wrap gap-3">
                <Link href={WEBSITE_DESIGNER} className={cn(buttonVariants({ size: "lg" }), "rounded-full px-6")}>Designer</Link>
                <Link href={WEBSITE_RAPPER} className={cn(buttonVariants({ variant: "outline", size: "lg" }), "rounded-full px-6")}>Rapper</Link>
                <Link href={WEBSITE_CONTACT} className={cn(buttonVariants({ variant: "outline", size: "lg" }), "rounded-full px-6")}>Contact</Link>
            </div>
        </section>
    )
}
