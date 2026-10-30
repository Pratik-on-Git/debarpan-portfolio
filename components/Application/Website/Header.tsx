import { Suspense } from "react"
import Link from "next/link"
import { SITE } from "@/lib/site"
import { WEBSITE_DESIGNER } from "@/routes/WebsiteRoute"
import GridToggle from "./GridToggle"
import HeaderNav from "./HeaderNav"

// Site header from the design: name + email · pill nav · grid toggle.
// Phones: name and toggle on the first row, the nav pill full width below.
//
// Sticky, with a progressive blur behind it: a ::before layer blurs (and
// lightly tints with the canvas colour) what scrolls underneath. The mask
// keeps it at full strength behind the name, nav and toggle, then fades it
// to nothing across the bottom padding — no hard edge, and the text never
// sits over un-blurred content. The tint is invisible at the top of the page. The header itself
// ignores pointer events so the faded, see-through lower part never blocks
// clicks on the page below; only its controls take clicks.
//
// The pill highlights the current page with usePathname() (request data under
// Cache Components), so it streams in behind Suspense; the fallback is the
// same pill without a highlight, so the static HTML always has full nav.
const Header = () => (
    <header className="pointer-events-none sticky top-0 z-50 before:absolute before:inset-0 before:bg-pf-canvas/70 before:mask-[linear-gradient(#000,#000_calc(100%-1.5rem),transparent)] before:backdrop-blur-md sm:before:mask-[linear-gradient(#000,#000_calc(100%-2.6rem),transparent)]">
        <div className="relative mx-auto w-full max-w-[1280px] px-4 pt-5 pb-6 sm:px-[50px] sm:pt-10 sm:pb-[2.6rem]">
            <a
                href="#main-content"
                className="pointer-events-auto sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-black focus:px-3 focus:py-2 focus:text-sm focus:text-white"
            >
                Skip to content
            </a>
            <div className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-4 lg:grid-cols-[1fr_auto_1fr]">
                <div className="pointer-events-auto min-w-0 justify-self-start">
                    <Link href={WEBSITE_DESIGNER} className="block truncate text-base font-medium tracking-[-0.015em] text-[#2b2b2b] sm:text-lg">
                        {SITE.name}
                    </Link>
                    <a href={`mailto:${SITE.email}`} className="block truncate text-sm text-[#6b6b6b] hover:text-black sm:text-base">
                        {SITE.email}
                    </a>
                </div>

                <div className="pointer-events-auto col-span-2 row-start-2 lg:col-span-1 lg:col-start-2 lg:row-start-1">
                    <Suspense fallback={<HeaderNav pathname={null} />}>
                        <HeaderNav />
                    </Suspense>
                </div>

                <div className="col-start-2 row-start-1 flex justify-end lg:col-start-3">
                    <GridToggle className="pointer-events-auto" />
                </div>
            </div>
        </div>
    </header>
)

export default Header
