# Debarpan — Portfolio

Portfolio site for Debarpan (designer + rapper) with a private, owner-only admin portal for contact-form leads.

Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind v4 · MongoDB (Mongoose) · Geist.

## Pages

| Area | Routes |
| --- | --- |
| Public | `/designer` (home; `/` redirects here), `/designer/work/[slug]` (case studies), `/works`, `/rapper`, `/contact` |
| Admin (owner only) | `/admin/dashboard`, `/admin/leads`, `/admin/leads/details/[id]`, `/admin/trash`, `/admin/settings` |
| Sign-in | `/auth/login` (password, then a 6-digit code emailed to the owner) |

The public site has light and dark themes (the visitor's choice, else the system setting). The admin portal is always light.

## Setup

Requires Node ≥ 22.18 and a MongoDB database.

1. `npm install`
2. Copy `.env.example` to `.env.local` and fill in every value (see below).
3. Create the admin account (only one can exist):

   ```bash
   npm run admin -- create
   ```

4. Create the lead collection's indexes (also required on every deploy, see [Deploying](#deploying)):

   ```bash
   npm run indexes -- sync
   ```

5. `npm run dev` → <http://localhost:3000>. The admin portal is at `/admin` (sign in at `/auth/login`).

Without SMTP configured in development, admin sign-in codes are printed in the server console.

### Environment variables

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public origin (canonical URLs, sitemap, emails). Must be set at **build** time. |
| `TRUSTED_PROXY_HOPS` | Number of proxies appending to `X-Forwarded-For` (rate-limit trust boundary). |
| `MONGODB_URI`, `MONGODB_DB_NAME` | Database. |
| `ADMIN_EMAIL` | The only address allowed to sign in. |
| `AUTH_SECRET` | ≥ 32 characters; signs sessions. Rotating it signs everyone out. |
| `NODEMAILER_HOST`, `_PORT`, `_EMAIL`, `_PASSWORD` | SMTP. Required in production: sign-in codes are emailed. |
| `LEAD_NOTIFICATION_EMAIL` | Where new-lead alerts go (comma list; defaults to `ADMIN_EMAIL`). |

## Admin account

There is no sign-up or "forgot password" on the website. Manage the account from the server:

```bash
npm run admin -- reset-password   # new password, signs out every device
npm run admin -- set-email        # after changing ADMIN_EMAIL
npm run admin -- unlock           # clear a lockout after failed sign-ins
npm run admin -- sign-out-all
npm run admin -- status
```

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build / server |
| `npm run lint` · `npm run typecheck` · `npm test` | Checks |
| `npm run admin -- <command>` | Owner account CLI (above) |
| `npm run indexes` | Report the lead collection's indexes against `lib/leadIndexes.ts` |
| `npm run indexes -- sync` | Create missing indexes and drop undeclared ones |
| `node scripts/trace-process-art.mts` | Re-trace `public/img/process/*-tile.webp` into the particle SVGs |

To build while a dev server is running: `NEXT_DIST_DIR=.next-check npx next build`.

## Deploying

- Set `NEXT_PUBLIC_SITE_URL` in the host's build settings; a production build refuses to run without it.
- Run `npm run indexes -- sync` against the production database. This is required: the contact form's duplicate guard is a unique index that automatic index creation can silently fail to build. `GET /api/health` reports `duplicateGuard: "enforced" | "missing"`.
- SMTP must work in production, or the owner cannot sign in (a failed send returns 503).

## Content

Page copy lives in `lib/content/` (items marked `TODO(content)` are placeholders awaiting the client), site identity and social links in `lib/site.ts`, and images in `public/img/<section>/`. A new case study is a content entry in `lib/content/projects.ts`, not a new page.

See `CLAUDE.md` for architecture, the design system and conventions.
