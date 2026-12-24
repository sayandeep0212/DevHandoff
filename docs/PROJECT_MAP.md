# Project Map

DevHandoff catches design-to-code drift (Figma vs the live page).
Current scope: website in `apps/web` (Phase 1 built; Phase 2 awaits approval).

## Stack
- Framework: Next.js 16.5.3 (App Router), React 19.3.1, TypeScript 7.1.2 (strict)
- Styling: Tailwind CSS 4.3.5 + CSS variable design tokens (light/dark, single cobalt accent)
- Data & Validation: PostgreSQL + Prisma 7.10.1 (`@prisma/client` + CLI aligned), Zod 4.6.7
- Testing: Vitest 5.1.2 (unit), Playwright 1.66.1 (E2E)
- Package manager: pnpm 12.23.0

## Run / Test Commands
- Dev: `pnpm --filter @devhandoff/web dev`
- Build: `pnpm --filter @devhandoff/web build` (use `exec next build --webpack` inside restricted Windows sandboxes)
- Type check: `pnpm --filter @devhandoff/web typecheck`
- Unit tests: `pnpm --filter @devhandoff/web test`
- E2E tests: `pnpm --filter @devhandoff/web test:e2e`
- Prisma generate: `pnpm --filter @devhandoff/web exec prisma generate`

## Folder Purposes
- `apps/web/src/app/` — App Router pages, API routes, layout, global CSS, `sitemap.ts`, `robots.ts`
- `apps/web/src/components/` — header, footer, theme toggle, hero slider, demo report, FAQ, waitlist form
- `apps/web/src/lib/` — sample fixture data, demo filters, waitlist Zod schema + rate limit, Prisma helper
- `apps/web/prisma/` — `schema.prisma` (`WaitlistEntry`), paired with `apps/web/prisma.config.ts`
- `apps/web/e2e/` — Playwright smoke tests (`public-site.spec.ts`)
- `docs/` — product, architecture, API, roadmap, testing, sponsorship, marketing, map, progress

## Routes (`apps/web`)
### Phase 1 — Built
- `/` — landing page (hero + design-vs-live slider, problem, 4-step flow, features, example report, FAQ, waitlist)
- `/demo` — interactive sample report (mismatch list, filters, copy CSS/Tailwind, local approval toggle)
- `/pricing` — plans from `docs/SPONSORSHIP.md` (marked planned)
- `/sponsors` — sponsorship offer, boundaries, and contact
- `/docs` — getting started (marked "in development")
- `/privacy` — draft from `PRIVACY.md` (marked needing legal review)
- `/sitemap.xml`, `/robots.txt` — SEO metadata routes
- `POST /api/waitlist` — Zod validation, dedup (`P2002` → 409), rate limit (429), honeypot, consent

### Phase 2 (after Phase 1 approval)
- `POST /api/v1/reports`, `GET /api/v1/reports/:id`, `PATCH /api/v1/mismatches/:id`, `DELETE /api/v1/reports/:id`

## Data Models
- Phase 1 (`schema.prisma`): `WaitlistEntry` (`id`, `email @unique`, `role?`, `consentAt`, `createdAt`)
- Phase 2 (planned): `users`, `teams`, `memberships(role)`, `projects`, `reports`, `mismatches`, `comments`, `api_tokens(hash)`

## Feature → Files
- Tokens & theme → `apps/web/src/app/globals.css`, `apps/web/src/app/layout.tsx`, `apps/web/src/components/theme-toggle.tsx`
- Navigation & shell → `apps/web/src/components/site-header.tsx`, `apps/web/src/components/site-footer.tsx`
- Landing & hero slider → `apps/web/src/app/page.tsx`, `apps/web/src/components/hero-comparison-slider.tsx`
- Demo report & filters → `apps/web/src/app/demo/page.tsx`, `apps/web/src/components/demo-report.tsx`, `apps/web/src/lib/demo-filters.ts`
- Waitlist & DB → `apps/web/src/app/api/waitlist/route.ts`, `apps/web/src/lib/waitlist.ts`, `apps/web/src/lib/db.ts`, `apps/web/prisma/schema.prisma`, `apps/web/prisma.config.ts`
- Other pages → `apps/web/src/app/{pricing,sponsors,docs,privacy}/page.tsx`, `sitemap.ts`, `robots.ts`
- Tests → `apps/web/src/lib/*.test.ts`, `apps/web/e2e/public-site.spec.ts`
