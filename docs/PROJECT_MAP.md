# Project Map

DevHandoff catches design-to-code drift (Figma vs the live page).
Current scope: website in `apps/web` (comes before plugin/extension/CLI in `docs/ROADMAP.md`).

## Stack
- Framework: Next.js 16.5.3 (App Router), React 19.3.1, TypeScript 7.1.2 (strict)
- Styling: Tailwind CSS 4.3.5 + CSS variable design tokens (light/dark, single cobalt accent)
- Data & Validation: PostgreSQL + Prisma (`@prisma/client` 7.10.1), Zod 4.6.7
- Testing: Vitest 5.1.2 (unit), Playwright 1.66.1 (E2E)
- Package manager: pnpm 12.23.0

## Run / Test Commands
- Dev: `pnpm --filter @devhandoff/web dev`
- Build: `pnpm --filter @devhandoff/web build`
- Type check: `pnpm --filter @devhandoff/web typecheck`
- Unit tests: `pnpm --filter @devhandoff/web test`
- E2E tests: `pnpm --filter @devhandoff/web test:e2e`

## Folder Purposes
- `apps/web/src/app/` — Next.js App Router pages, layout, global CSS tokens
- `apps/web/src/components/` — shared UI components (header, footer, theme toggle, hero slider, FAQ, waitlist)
- `apps/web/src/lib/` — sample fixture data and shared utilities
- `docs/` — product, architecture, API, roadmap, testing, sponsorship, marketing, map, progress
- Root `*.md` — README, CLAUDE, PRIVACY, SECURITY, CONTRIBUTING, CODE_OF_CONDUCT, CHANGELOG

## Routes (`apps/web`)
### Built (Phase 1)
- `/` — landing page (hero + design-vs-live slider, problem, 4-step flow, features, example report, FAQ, waitlist)

### Pending (Phase 1)
- `/demo` — interactive sample report (mismatch list, filters, copy CSS/Tailwind)
- `POST /api/waitlist` — waitlist signup (Zod, dedup, rate limit, honeypot, consent) + Prisma schema
- `/pricing`, `/sponsors`, `/docs`, `/privacy`, `sitemap.ts`, `robots.ts`

### Phase 2 (after Phase 1 approval)
- `POST /api/v1/reports`, `GET /api/v1/reports/:id`, `PATCH /api/v1/mismatches/:id`, `DELETE /api/v1/reports/:id`

## Data Models (planned)
- Phase 1: `WaitlistEntry` (email, role?, consentAt, createdAt)
- Phase 2: `users`, `teams`, `memberships(role)`, `projects`, `reports`, `mismatches`, `comments`, `api_tokens(hash)`

## Feature → Files
- Tokens & theme → `apps/web/src/app/globals.css`, `apps/web/src/app/layout.tsx`, `apps/web/src/components/theme-toggle.tsx`
- Navigation & shell → `apps/web/src/components/site-header.tsx`, `apps/web/src/components/site-footer.tsx`
- Landing page → `apps/web/src/app/page.tsx`
- Hero comparison slider → `apps/web/src/components/hero-comparison-slider.tsx`
- Sample fixture data → `apps/web/src/lib/sample-report.ts`
- FAQ & waitlist UI → `apps/web/src/components/faq-accordion.tsx`, `apps/web/src/components/waitlist-section.tsx`
