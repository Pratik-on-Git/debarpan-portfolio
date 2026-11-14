@AGENTS.md

# Debarpan Portfolio — project guide

Client portfolio for **Debarpan** (designer + rapper) with a private admin portal
that only the owner can sign in to. Built by the same team as EnergyFlow
(`../EnergyFlow`) and deliberately follows its file structure, naming and API
conventions — check EnergyFlow's `MASTER_DOCUMENTATION.md` when unsure how
something "should" look, then adapt it to TypeScript + Next 16.

## Scope (current)

- Public pages: **/designer**, **/rapper**, **/contact** (`/` → 307 → `/designer`, set in `next.config.ts` until a real home page exists).
- Admin portal: **/admin/dashboard**, **/admin/leads**, **/admin/leads/details/[id]**, **/admin/trash?trashof=leads**, **/admin/settings**.
- Only feature with data: **contact-form leads**. Page copy lives in `lib/content/*.ts` (marked `TODO(content)`).
- **Designer page (= the home page) is built from the Figma "HOME — Apple style" frame** (dark; see Design system). Still missing from the client: experience details for Graphe / Sconto / Quatred Arts, Hibiscus District phone screenshots, real projects behind the design's own "Project Two / Project Three" placeholders (+ case-study links), the "Projects shipped" figure ("00+"), the process artwork files, and LinkedIn / Behance / Instagram / résumé links (`lib/site.ts`; empty hrefs aren't rendered).
- **Rapper page** uses the shared dark components (`PageHero`/`Section`/`SectionHeader`/`ContentPending`/`ContactCta`) — waiting on its own Figma. **Contact** is built from the Figma "CONTACT" frame (see Design system); 404 uses the same dark language.

## Stack — and what's different from EnergyFlow

- **Next 16.4** (App Router, Turbopack). Read `node_modules/next/dist/docs/` before using an API. Key differences from EnergyFlow (Next 15):
  - `middleware.js` → **`proxy.ts`** (export `proxy`, Node runtime).
  - **Cache Components + Partial Prefetching are ON.** Any `cookies()`, `headers()`, `searchParams`, `params`, `usePathname()`/`useSearchParams()`, `Date.now()` or DB read must sit behind `<Suspense>` or a `"use cache"` scope, or the build fails ("blocking route"). Pattern used: static server `page.tsx` → client component inside `<Suspense>`.
  - `revalidateTag(tag, profile)` needs 2 args; `updateTag` for read-your-writes.
  - Admin GET route handlers call `connection()` (inside `requireAdmin`) so they're never prerendered; `catchError` calls `unstable_rethrow` so Next's control-flow errors aren't swallowed.
- **TypeScript strict** (EnergyFlow is JS). React 19.3, Tailwind v4, shadcn **base-vega** style = **Base UI** primitives (no `asChild`; use `render` prop, or `buttonVariants()` on a `<Link>`). `cn` comes from the `cn` package.
- **Geist** (sans) + **Geist Mono** everywhere, via `next/font/google` in `app/layout.tsx` → `--font-geist-*` → mapped to `font-sans`/`font-mono` in `app/globals.css`. Don't add other fonts.
- MongoDB + **Mongoose 9** (pre hooks have no `next`; use `returnDocument: "after"`, not `new: true`; filter type is `QueryFilter`). **Zod 4** (`z.email()`, `{ error: "…" }`, `z.iso.datetime()`), `@hookform/resolvers` 6, react-hook-form, TanStack Query (admin only), sonner, Nodemailer 10, jose, bcryptjs.
- `package.json` has `"type": "module"`. Node ≥ 22.18 (scripts/tests use Node's built-in TS type stripping).

## Structure (EnergyFlow layout)

```text
app/
  layout.tsx, globals.css, not-found.tsx, error.tsx, robots.ts, sitemap.ts
  (root)/(website)/{designer,rapper,contact}/page.tsx + layout.tsx (Header/Footer)
  (root)/(admin)/admin/{dashboard,leads,leads/details/[id],trash,settings,[...missing]}/page.tsx + layout.tsx + not-found.tsx
  (root)/auth/login/page.tsx + layout.tsx           ← no register / forgot-password, by design
  api/auth/{login,verify-otp,resend-otp,logout,logout-all,me,change-password}/route.ts
  api/lead/route.ts (GET admin list · POST public form), get/[id], update, mark-read, delete, export, stats
components/ui/                      shadcn primitives (+ native-select.tsx)
components/Application/Website/     Header(+HeaderNav, HeaderShell, GridToggle), Footer, SectionLink, LiveClock, designer/*, portfolio/ (Section, SectionHeader, LocalNav, Pill, Emphasis, PageHero, ContactCta, ContentPending, NotFoundContent), contact/ (ContactForm, CopyEmailButton)
components/Application/Admin/       AdminShell, AdminProviders, PageHeader, AdminEmptyState, ConfirmDialog, TrashView, leads/*, dashboard/*, settings/*
components/Application/Auth/        LoginFlow
email/                              _shared.ts + one template per file (adminOtp, leadNotification, passwordChanged)
hooks/                              useDebounce, useUnsavedChanges
lib/                                helpers/config; lib/services/* = server-only data access; lib/content/* = page copy
models/                             Admin.model.ts, AdminOtp.model.ts, Lead.model.ts
routes/                             WebsiteRoute.ts, AdminPanelRoute.ts (path constants — never hardcode paths)
scripts/admin.mts                   owner account CLI
tests/*.test.ts                     node:test on pure lib modules
proxy.ts
```

## Design system (from the client's Figma "HOME — Apple style" frame, 1280px wide, dark)

- The public site is dark: `app/(root)/(website)/layout.tsx` (and `app/not-found.tsx`) wrap it in `data-site="portfolio"` + `dark` — `dark` flips the shadcn tokens (contact form inputs, skeletons) and `html:has([data-site="portfolio"])` paints `<html>` black with `color-scheme: dark`. Admin and sign-in stay light. Website `viewport.themeColor` is `#000`.
- Black canvas; cards `#121212` with a `#2B2B2B` hairline, radius 50px (28px on phones), 1180px wide in a 1280px frame with 50px gutters — use `PAGE_FRAME` and `CARD` from `portfolio/Section.tsx`. Sections are 160px apart (`Section` = `pt-24 sm:pt-32 lg:pt-40`).
- Colours are Tailwind tokens in `app/globals.css`: `pf-canvas` #000, `pf-stage` #060606, `pf-card` #121212, `pf-panel` #1A1A1A, `pf-pill` #161616, `pf-raised` #212121, `pf-line` #2B2B2B, `pf-edge` #3A3A3C, `pf-stone` #6C6456, `pf-cream` #FFFCE1, `pf-ink` #F5F5F7, `pf-soft` #A1A1A6, `pf-muted` #86868B, `pf-subtle` #6E6E73, `pf-dim` #7C7C7C, `pf-lilac` #BCC0FF, `pf-photo` #DAD6D5. Utilities: `pf-button-gradient` (#4A48C2 → #8A88D3 pills) and `pf-text-gradient` (#667CFF → #885BFF type). Use these, not raw hex.
- Type: Geist everywhere. Section pattern (`SectionHeader`): eyebrow 20px lilac · title 64px Medium, leading 1.04, tracking −0.03em (`DISPLAY_TITLE`) · lead 24px muted (`SECTION_LEAD`). Card headlines 52px Regular. Two-tone copy is written as `"plain **bright** plain"` in `lib/content` and rendered by `portfolio/Emphasis.tsx`. `font-accent` (Funnel Display 500) is only for the gradient "Beautifully." accent.
- Buttons: `pillClassName({ variant: "primary" | "ghost", size: "md" | "sm" })` in `portfolio/Pill.tsx`. `ProjectButton` / `ChevronLink` render a dimmed, inert "coming soon" pill/link when a project has no `href` — never a dead link.
- Sizing: cards are `@container`s; positions/sizes copied from Figma are in `cqw` (px ÷ 11.8 on a 1180px card) so compositions scale instead of breaking at breakpoints. Phones get a stacked layout via `md:`/`lg:` overrides.
- Header (all public pages) is **sticky** and scroll-aware (`HeaderShell` + `hooks/useScrollHeader.ts` → `data-mode="top|floating|hidden"`, plus `data-floating`/`data-hidden` for `group-data-*/header:` variants). 98px on desktop. **Top** (≤40px): the design's full-width band — `rgba(66,66,66,0.2)` over a blur `::before`. **Floating** (scrolled, or scrolling up): the whole bar is wrapped in one frosted dark `bg-pf-pill/80` capsule layer (inset 8px → concentric with the nav pill; fully rounded on `lg`, 32/36px when it wraps to two rows), the name insets. **Hidden** (scrolling down past 200px): slides up out of view, then `visibility: hidden` so Tab can't land on it and jump the page. Transform/opacity only — the header box never resizes, so the page never shifts. The header is `pointer-events-none` with `pointer-events-auto` on its controls, so the see-through parts never block clicks; `[id]` anchors use `scroll-margin-top: 10rem` to clear it. Contents: name + email · dark pill nav (`#212121` active capsule, cream text) · "Grid Off/On" toggle that overlays the layout grid (`lib/gridOverlay.ts`, `useSyncExternalStore` + localStorage, synced across tabs).
- Footer (all public pages): credit · Work / Studio / Connect columns · copyright + coordinates. Year, location, credit, socials and résumé come from `lib/site.ts`. Links to designer sections use `SectionLink` (plain `#hash` `<a>` on /designer so Lenis glides, `<Link>` elsewhere).
- Designer page (`app/(root)/(website)/designer/page.tsx`, content in `lib/content/designer.ts`) = `components/Application/Website/designer/*`, top to bottom:
  - `LocalNav` (shared, `portfolio/LocalNav.tsx`) — sticky Apple-style sub-nav (Overview · Work · Process · About + "Hire me"), scroll-spy via `aria-current="location"`. Sticks at `top-0 z-40`; the site header (z-50) covers it when it floats back in. Props: `label`, optional `title` (left), `items` (section ids), `cta` (mailto/external → `<a>`, route → `<Link>`).
  - `DesignerHero` (`#overview`) — two-tone headline + CSS foldable `DeviceFrame` holding `ProfileScreen`.
  - `ProfileScreen` — the profile "app" (`Portrait`, name, bio, career path, ARIA `ExperienceTabs`), sized in `cqw` of its own screen (px ÷ 9.5 on the 950px screen) so it renders at three scales: hero device, the zoomed laptop in `CloserLook`, and the 440px isometric layer in `Anatomy`. `variant="responsive"` names the container `screen` and stacks below 672px (`@max-2xl/screen:`); `variant="fixed"` never stacks. `decorative` copies are `inert` + `aria-hidden` (only the hero's tabs are interactive).
  - `Highlights` — Apple-style gallery: 1180px cards in a row, next card peeks in, pager below (buttons, dots, ←/→, swipe; no autoplay; off-screen cards `inert`; controls hide with one slide).
  - `CloserLook` — zoomed MacBook + four "+" hotspots (`aria-expanded` toggles, all open by default as designed); below `lg` the notes list under the stage.
  - `Anatomy` — four isometric planes (`matrix(0.866,0.5,-0.866,0.5)`), labels with leaders; hovering a label/layer lifts it.
  - `ExperienceStats`, `SelectedWork` (`#work`), `Process` (`#process`), `About` (`#about`), then the shared `ContactCta`.
  - Phones (`PhoneMockup`, drawn social-feed fallback), laptop and device frames are CSS; process/project art is `Artwork` (drawn SVG halftone motifs `rings|pinwheel|chevron|loop` × tones) until `art.image` is set. Images are always optional with designed fallbacks.
- Contact page (`app/(root)/(website)/contact/page.tsx`, copy in `lib/content/contact.ts`): `LocalNav` with title (Email · Project enquiry · Elsewhere + "Email me" mailto) · gradient "hello." · 1080px "Get in touch" grid — detail cards (email with "Write an email" + `CopyEmailButton`, location, Elsewhere rows from `SITE.socials` showing "Soon" until an href exists) beside the `ContactForm` card (`#enquiry`) · "Pick what fits." option cards linking to `#enquiry`. The form follows the design: name, email, topic as pill tags (visually hidden native radios over `INQUIRY_TYPES`, so the lead vocabulary and `?for=` pre-selection are unchanged), optional company, message. Phone is still accepted by the API (older leads, admin call/WhatsApp) but no longer asked.
- **Live mock-up clocks** (phone status bars) use `<LiveClock format fallback timeZone />` (`components/Application/Website/LiveClock.tsx`). One shared minute timer in `lib/liveClock.ts` (`useSyncExternalStore`): server/hydration render the design's static fallback (no `Date` on the server — Cache Components), then the real time; re-aligned to each minute boundary, catches up on tab visibility/focus, stops when no clock is mounted. Formats in `lib/clockFormat.ts` (`status` "9:41", plus `menuTime` "9:41 AM" / `menuDate` "Mon Jun 22" kept for a future menu bar; tested). `DESIGNER_CONTENT.clock.timeZone`: undefined = visitor's local time, or an IANA zone like "Asia/Kolkata" for Debarpan's time; invalid zones fall back.
- Images live in `public/img/<section>/` (portrait: `public/img/profile/profile.png`, 576×620 = 3× the tile). `next/image` in Next 16 uses `preload`, not the deprecated `priority`.

## Smooth scrolling (Lenis 1.3.27)

- One global instance: `components/Application/LenisProvider.tsx` (`<ReactLenis root>` in `app/layout.tsx`, so portfolio, auth and admin). Read it with `useLenis()`; for programmatic scrolling use `lenis.scrollTo(target)` — never `scrollTo({ behavior: "smooth" })` or CSS `scroll-behavior: smooth`.
- Options (module constant; the React adapter rebuilds the instance if options change): `autoRaf`, `anchors` (honours `scroll-margin-top`, so the global `[id] { scroll-margin-top: 10rem }` clears the sticky header), `allowNestedScroll` (sidebar, sheets, dialogs, tables, textareas scroll natively), `stopInertiaOnNavigate`, `respectReducedMotion`, `syncTouch: false` (touch stays native), `autoToggle: false`.
- **Overlays:** `ScrollLockSync` watches `<html>`/`<body>` and pauses Lenis whenever anything locks page scroll (Base UI sets `overflow-y: hidden` on `<html>`), resuming when it unlocks. Chosen over `autoToggle`, which needs `transition-behavior` (Safari ≥ 17.4/Firefox ≥ 129) and writes inline `overflow` that fights Base UI's lock.
- **Navigation:** `RouteSync` drops an in-flight glide on pathname change (layout effect, before paint) and on `popstate`, so Next's scroll-to-top and the browser's back/forward restoration win. Query-only changes are untouched.
- **Same-page `#hash` links must be plain `<a>`** (see `CtaLink` in `PageHero`), not `<Link>` — Next's own instant hash scroll would fight the glide. Skip-link targets (`main#main-content`, `main#admin-content`) have `tabIndex={-1}`.
- Lenis CSS lives in `app/globals.css` (copied from `lenis/dist/lenis.css`, minus the `.lenis-stopped { overflow: clip }` self-lock and the autoToggle transition — keep in sync on upgrades). Lenis sets `html { height: auto }`, so full-height layouts use `min-h-svh`, not `min-h-full`.
- Scrollable areas that must never be smoothed can opt out with `data-lenis-prevent` (or `-wheel`/`-touch`/`-vertical`/`-horizontal`).
- Verified end to end (19 checks: glide, overlay pause/resume, mid-glide link/back navigation, anchors + header offset + hash + focus, reduced motion, nested scroll, short pages, phone overflow, console) — see Visual verification for the method.

## Visual verification

Pixel work is checked against the Figma by screenshotting a production build: `NEXT_DIST_DIR=.next-check npx next build && NEXT_DIST_DIR=.next-check npx next start -p 3456`, then `puppeteer-core` with the installed Chrome (installed in the session scratchpad, not the project) at 1280px and at 390px with `isMobile` (plain `chrome --headless --window-size` can't go below ~500px wide). The script also reports any element wider than the viewport. On Windows, stopping the background `npx next start` task leaves the node child running: free the port by killing the PID whose command line is `next … start -p 3456`.

## Conventions

- Naming: components PascalCase `.tsx`; Next special files lowercase; models `Name.model.ts` exporting `NameModel` via `mongoose.models.X || mongoose.model(...)`; hooks `useX.ts`; emails camelCase functions returning HTML built from `email/_shared.ts` (always `esc()` user input).
- Routes: constants in `routes/*`. Admin: `ADMIN_<ENTITY>_SHOW / _DETAILS(id)`, trash `ADMIN_TRASH_OF(entity)`. New admin page → add constant + `lib/adminSidebarMenu.ts` entry.
- **API route recipe**: `const guard = await requireAdmin(request); if (!guard.ok) return guard.res` → `connectDB()` → Zod `safeParse` (`validationError(error)` returns `{fields}`) → work → `response(success, status, message, data)`; `catch → catchError(error, "friendly message")`. HTTP status always equals `statusCode` (unlike EnergyFlow). Public mutations: `isSameOrigin` + `rateLimit`.
- Resource layout mirrors EnergyFlow: `route.ts` (list), `get/[id]`, `update`, `delete` (PUT `SD` trash / `RSD` restore, DELETE `PD` — **only already-trashed rows**), `export`.
- Soft delete via `deletedAt` (null = live). Escape regex input with `escapeRegex`. Status/notes edits use optimistic concurrency on `updatedAt` (409 → "Reload latest (discard edits)"). Read-state and trash changes use `timestamps: false` so they don't trigger false conflicts.
- Shared vocabularies (inquiry types, statuses, limits) live **only** in `lib/leadConfig.ts`; schemas **only** in `lib/zodSchema.ts` (used by client and server).
- Pure modules (`leadConfig`, `zodSchema`, `safeRedirect`, `csv`, `passwordPolicy`, `generateTicketId`, `format`) use relative `./x.ts` imports so `node --test` can load them; everything else uses `@/`.
- Client fetches go through `lib/apiClient.ts` (`apiFetch` public, `adminFetch` admin — on 401 it clears the cookie and redirects to sign-in with a callback). Admin query keys in `lib/adminQueries.ts`; invalidate those keys after mutations.
- Comments explain *why*, in full sentences, like EnergyFlow. 4-space indent, double quotes, no semicolons.

## Admin authentication (single owner)

- Sign-in = **password → 6-digit code emailed to the owner** → session.
  - Step 1 (`/api/auth/login`) only succeeds for the email in **`ADMIN_EMAIL`**; any other email gets the same "Incorrect email or password" (bcrypt runs against a dummy hash, so timing matches). It sets a signed **challenge cookie** (10 min, path `/api/auth`).
  - Step 2 (`/api/auth/verify-otp`) requires that cookie — knowing the email is never enough (fixes EnergyFlow's reset-without-OTP hole). Code stored as HMAC bound to the challenge; 5 attempts; consumed atomically; resend has 30 s cooldown, max 3.
  - Session: HS256 JWT (`AUTH_SECRET`) in httpOnly, SameSite=Strict cookie (`__Host-dp_admin` in prod), 12 h. Carries `sessionVersion`; bumping it (password change, "sign out everywhere", CLI) revokes all sessions.
- Two layers: `proxy.ts` = optimistic signature check + redirects (no DB). **`requireAdmin()` in `lib/authentication.ts` = the real check** (DB: account exists, email still equals ADMIN_EMAIL, sessionVersion matches) + same-origin check on mutations. Every admin API route must call it.
- Lockout: 10 wrong passwords → 15 min lock (in DB, survives restarts). Per-IP throttles are in-memory (reset on restart, per instance) — acceptable here, same caveat as EnergyFlow.
- Post-login redirect only accepts `/admin…` paths (`lib/safeRedirect.ts`) — fixes EnergyFlow's open redirect.
- No public sign-up / forgot-password. Account management: `npm run admin -- create | reset-password | set-email | unlock | sign-out-all | status` (needs DB access = trust boundary; refuses a second admin).
- Without SMTP in **development**, sign-in codes are printed to the server console. In **production** a failed send returns 503 (no code is created) — SMTP must work or the owner can't sign in.

## Leads (contact form)

- Public `POST /api/lead`: same-origin only, ≤16 KB body, 5 per IP / 10 min, Zod-cleaned (control/zero-width chars stripped, whitespace collapsed, email lowercased, name must contain a letter in any script), honeypot `website` + `elapsedMs < 2.5 s` → fake success (no write), duplicate (same email + message within 10 min) → returns the original `DP-XXXXXXXX` ref. Owner alert email sent with `after()` (never delays/fails the visitor) with Reply-To = visitor; outcome stored in `notifiedAt` / `notifyError` and shown on the lead page.
- Fields: name, email, inquiry type, optional `company` (≤120, one line; shown on the lead page, alert email and CSV), message; `phone` stays optional in the schema/model.
- Form UX: draft kept in sessionStorage, `?for=designer|rapper` pre-selects the topic, server field errors mapped inline, reference shown on success.
- Admin list: URL-synced search/filters/sort/page (server clamps out-of-range pages), per-page selection (dropped when the page or filters change), bulk read/unread/trash/restore/delete forever, CSV export (selected or filtered, ≤5000 rows, formula-injection safe, UTF-8 BOM), 60 s polling + refetch on focus, unread badge in sidebar.
- Lead page: auto-marks read, status pipeline (New → Contacted → In discussion → Booked / Closed) with history, private notes (≤4000), unsaved-changes guard, conflict detection, reply/call/WhatsApp (+91 for bare Indian mobiles), trash/restore/purge.

## Commands

- `npm run dev` · `npm run build` · `npm run lint` · `npm run typecheck` · `npm test`
- Build beside a running dev server: `NEXT_DIST_DIR=.next-check npx next build` (PowerShell: `$env:NEXT_DIST_DIR='.next-check'; npm run build`). ESLint/gitignore already ignore `.next-*`.
- First run: copy `.env.example` → `.env.local` (or `.env`), fill it in, then `npm run admin -- create`.

## Env vars (see `.env.example`)

`NEXT_PUBLIC_SITE_URL`, `MONGODB_URI`, `MONGODB_DB_NAME`, `ADMIN_EMAIL`, `AUTH_SECRET` (≥32 chars; rotating it signs everyone out), `NODEMAILER_HOST/PORT/EMAIL/PASSWORD`, `LEAD_NOTIFICATION_EMAIL` (comma list; falls back to ADMIN_EMAIL).

## Open items / decisions to revisit

- Real content + images for Designer/Rapper (`lib/content/*`, `lib/site.ts` name/socials). Remote images need `images.remotePatterns` **and** CSP `img-src`; embeds (YouTube/Spotify) need CSP `frame-src` in `next.config.ts`.
- Whether `/` should become a real landing page instead of redirecting to `/designer`.
- No visitor auto-reply email (client chose owner-only alerts). Template pattern exists if wanted later.
- If deployed on serverless with heavy abuse, move rate limits to a shared store (Upstash/Redis or Mongo TTL).
- Keep this file updated as features land.
