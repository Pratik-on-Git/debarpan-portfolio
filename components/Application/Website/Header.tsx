import { Suspense } from "react"
import Link from "next/link"
import { SITE } from "@/lib/site"
import { WEBSITE_HOME } from "@/routes/WebsiteRoute"
import HeaderNav from "./HeaderNav"
import HeaderShell from "./HeaderShell"
import ThemeToggle from "./ThemeToggle"

// Site header from the design (98px on desktop): name + email · pill nav ·
// light/dark toggle, on a faint full-width band. Phones: name and toggle on
// the first row, the nav pill full width below.
//
// Two looks, switched by scroll (see HeaderShell / useScrollHeader):
// - At the top of the page: the design's band (grey tint + blur).
// - Once scrolled: the whole bar is wrapped in one floating dark capsule
//   (frosted, hairline ring, soft shadow). It slides out of view while
//   scrolling down and drops back in on the first scroll up.
//
// The capsule is a layer behind the controls, inset 8px around them, so its
// radius is concentric with the 56px nav pill (28 + 8 = 36 = fully rounded on
// one row; 24 + 8 = 32px on the two-row phone layout). Morphing in is
// opacity + scale on that layer and a small nudge of the row — transforms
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
        <div className="relative mx-auto w-full max-w-[1280px] px-4 pt-4 pb-4 sm:px-[50px] sm:pt-5 sm:pb-[22px]">
            <a
                href="#main-content"
                className="pointer-events-auto sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-pf-ink focus:px-3 focus:py-2 focus:text-sm focus:text-pf-canvas"
            >
                Skip to content
            </a>

            <div className="relative transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] sm:group-data-floating/header:translate-y-1">
                <span
                    aria-hidden
                    data-capsule
                    className={[
                        "pointer-events-none absolute -inset-2 origin-top rounded-[2rem] sm:rounded-[2.25rem] lg:rounded-full",
                        "bg-[var(--pf-capsule)] ring-1 ring-[var(--pf-ring)] backdrop-blur-xl backdrop-saturate-150",
                        "shadow-[var(--pf-capsule-shadow)]",
                        "scale-x-[0.985] scale-y-90 opacity-0 transition-[opacity,scale] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
                        "group-data-floating/header:scale-100 group-data-floating/header:opacity-100",
                    ].join(" ")}
                />

                <div className="relative grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-4 lg:grid-cols-[1fr_auto_1fr]">
                    <div className="pointer-events-auto min-w-0 justify-self-start transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-data-floating/header:translate-x-3 sm:group-data-floating/header:translate-x-4">
                        <Link href={WEBSITE_HOME} className="block truncate text-base leading-[1.3] font-medium tracking-[-0.025em] text-pf-cream sm:text-lg">
                            {SITE.name}
                        </Link>
                        <a
                            href={`mailto:${SITE.email}`}
                            className="mt-0.5 block truncate text-sm tracking-[-0.025em] text-pf-dim transition-colors hover:text-pf-cream sm:mt-1 sm:text-base"
                        >
                            {SITE.email}
                        </a>
                    </div>

                    <div className="pointer-events-auto col-span-2 row-start-2 lg:col-span-1 lg:col-start-2 lg:row-start-1">
                        <Suspense fallback={<HeaderNav pathname={null} />}>
                            <HeaderNav />
                        </Suspense>
                    </div>

                    <div className="col-start-2 row-start-1 flex justify-end lg:col-start-3">
                        <ThemeToggle className="pointer-events-auto" />
                    </div>
                </div>
            </div>
        </div>
    </HeaderShell>
)

export default Header
