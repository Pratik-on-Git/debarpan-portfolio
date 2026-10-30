import Link from "next/link"
import { SITE } from "@/lib/site"
import { WEBSITE_CONTACT, WEBSITE_DESIGNER, WEBSITE_RAPPER } from "@/routes/WebsiteRoute"

// Static footer. No copyright year from `new Date()`: with Cache Components a
// render-time clock read would block prerendering, and a build-time year goes
// stale. Add a fixed year here if the client wants one.
const Footer = () => {
    return (
        <footer className="border-t border-black/[0.06]">
            <div className="mx-auto flex w-full max-w-[1280px] flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-[50px]">
                <div>
                    <p className="text-sm font-semibold">{SITE.name}</p>
                    <p className="mt-1 text-sm text-muted-foreground">Designer &amp; rapper.</p>
                </div>
                <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
                    <Link href={WEBSITE_DESIGNER} className="hover:text-foreground">Designer</Link>
                    <Link href={WEBSITE_RAPPER} className="hover:text-foreground">Rapper</Link>
                    <Link href={WEBSITE_CONTACT} className="hover:text-foreground">Contact</Link>
                    {SITE.socials.map((social) => (
                        <a key={social.href} href={social.href} target="_blank" rel="noopener noreferrer" className="hover:text-foreground">
                            {social.label}
                        </a>
                    ))}
                </nav>
            </div>
        </footer>
    )
}

export default Footer
