# Project Map

DevHandoff catches design-to-code drift (Figma vs the live page).
Current scope: website in `apps/web` (comes before plugin/extension/CLI in `docs/ROADMAP.md`).

## Stack
- Framework: Next.js (App Router), TypeScript (strict)
- Styling: Tailwind CSS + CSS variable design tokens (light/dark, 1 accent)
- Data & Validation: PostgreSQL + Prisma, Zod
- Testing: Vitest (unit), Playwright (E2E)
- Package manager: pnpm

## Run / Test Commands (once scaffolded in `apps/web`)
- Dev: `pnpm --dir apps/web dev`
- Build: `pnpm --dir apps/web build`
- Type check: `pnpm --dir apps/web exec tsc --noEmit`
- Lint: `pnpm --dir apps/web lint`
- Unit tests: `pnpm --dir apps/web test`
- E2E tests: `pnpm --dir apps/web exec playwright test`
- DB migrate/generate: `pnpm --dir apps/web exec prisma generate`

## Folder Purposes
- `docs/` — product, architecture, API, roadmap, testing, sponsorship, marketing docs
- `apps/web/` — (planned) Next.js web app (public site in Phase 1; hosted reports in Phase 2)
- `.github/` — issue and PR templates
- Root `*.md` — README, CLAUDE, PRIVACY, SECURITY, CONTRIBUTING, CODE_OF_CONDUCT, CHANGELOG

## Routes (`apps/web`, planned)
### Phase 1 — Public site
- `/` — landing page (hero + design-vs-live slider, problem, 4-step flow, features, example report, FAQ, waitlist)
- `/demo` — interactive sample report (mismatch list, filters, copy CSS/Tailwind; labeled sample data)
- `/pricing` — plans from `docs/SPONSORSHIP.md` (marked planned)
- `/sponsors` — sponsorship offer and contact
- `/docs` — getting started (marked "in development")
- `/privacy` — draft from `PRIVACY.md` (marked needing legal review)
- `POST /api/waitlist` — waitlist signup (Zod, dedup, rate limit, honeypot, consent)

### Phase 2 — Hosted app (after Phase 1 approval)
- `POST /api/v1/reports` — upload report (project token)
- `GET /api/v1/reports/:id` — view report (member or share link)
- `PATCH /api/v1/mismatches/:id` — approve or must fix (designer/admin)
- `DELETE /api/v1/reports/:id` — delete report (admin)

## Data Models (Prisma, planned)
- Phase 1: `WaitlistEntry` (email, role?, consentAt, createdAt)
- Phase 2 (from `docs/DATA_AND_API.md`): `users`, `teams`, `memberships(role)`, `projects`, `reports`, `mismatches`, `comments`, `api_tokens(hash)`

## Feature → Files (update after scaffolding)
- Project map & progress → `docs/PROJECT_MAP.md`, `docs/PROGRESS.md`
- Agent rules → `CLAUDE.md`
- Product & API specs → `docs/PRD.md`, `docs/DATA_AND_API.md`, `docs/SPONSORSHIP.md`
- Privacy & security drafts → `PRIVACY.md`, `SECURITY.md`
- Landing, demo, waitlist, pricing, sponsors, docs, privacy → `apps/web/src/app/**` (not yet created)
