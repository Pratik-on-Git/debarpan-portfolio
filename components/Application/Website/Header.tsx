import { Suspense } from "react"
import Link from "next/link"
import { SITE } from "@/lib/site"
import { WEBSITE_DESIGNER } from "@/routes/WebsiteRoute"
import GridToggle from "./GridToggle"
import HeaderNav from "./HeaderNav"
import HeaderShell from "./HeaderShell"

// Site header from the design: name + email · pill nav · grid toggle.
// Phones: name and toggle on the first row, the nav pill full width below.
//
// Two looks, switched by scroll (see HeaderShell / useScrollHeader):
// - At the top of the page: no fill at all, just a blur of whatever slides
//   underneath, so the bar sits directly on the canvas like in the design.
// - Once scrolled: the whole bar is wrapped in one floating cream capsule
//   (frosted, hairline ring, soft shadow). It slides out of view while
//   scrolling down and drops back in on the first scroll up.
//
// The capsule is a layer behind the controls, inset 8px around them, so its
// radius is concentric with the 56px nav pill (28 + 8 = 36 = fully rounded on
// one row; 24 + 8 = 32px on the two-row phone layout). Morphing in is
// opacity + scale on that layer and a small lift of the row — transforms
// only, nothing reflows.
//
// The header ignores pointer events so its see-through parts never block
// clicks on the page below; only its controls take clicks.
//
// The pill highlights the current page with usePathname() (request data under
// Cache Components), so it streams in behind Suspense; the fallback is the
// same pill without a highlight, so the static HTML always has full nav.
const Header = () => (
    <HeaderShell>
        <div className="relative mx-auto w-full max-w-[1280px] px-4 pt-5 pb-6 sm:px-[50px] sm:pt-10 sm:pb-[2.6rem]">
            <a
                href="#main-content"
                className="pointer-events-auto sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-black focus:px-3 focus:py-2 focus:text-sm focus:text-white"
            >
                Skip to content
            </a>

            <div className="relative transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] sm:group-data-floating/header:-translate-y-4">
                <span
                    aria-hidden
                    className={[
                        "pointer-events-none absolute -inset-2 origin-top rounded-[2rem] sm:rounded-[2.25rem] lg:rounded-full",
                        "bg-pf-pill/80 ring-1 ring-black/[0.06] backdrop-blur-xl backdrop-saturate-150",
                        "shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-12px_rgba(40,32,20,0.22)]",
                        "scale-x-[0.985] scale-y-90 opacity-0 transition-[opacity,scale] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
                        "group-data-floating/header:scale-100 group-data-floating/header:opacity-100",
                    ].join(" ")}
                />

                <div className="relative grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-4 lg:grid-cols-[1fr_auto_1fr]">
                    <div className="pointer-events-auto min-w-0 justify-self-start transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-data-floating/header:translate-x-3 sm:group-data-floating/header:translate-x-4">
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
        </div>
    </HeaderShell>
)

export default Header
