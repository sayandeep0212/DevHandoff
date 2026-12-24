# Progress

## Done
- Mode A setup, `git init`, docs commit (`fc68777`).
- Scaffold, CSS design tokens (light/dark, cobalt accent), layout shell, and landing page `/` with interactive Design-vs-Live slider (`4b2b9a1`).
- `/demo` interactive sample report with search, category/severity/status filters, CSS & Tailwind copy buttons, local approval toggle, empty state, and sample-data labeling.
- Waitlist backend: `POST /api/waitlist` (Zod validation, email normalization, consent literal check, honeypot, in-memory IP rate limit, Prisma `P2002` duplicate handling, consistent error shape), `apps/web/prisma/schema.prisma` (`WaitlistEntry`), and `apps/web/prisma.config.ts`.
- Aligned `prisma` CLI to `7.10.1` matching `@prisma/client` `7.10.1` and ran `prisma generate` cleanly.
- Built `/pricing` (marked planned), `/sponsors` (no invented sponsors), `/docs` (in development), `/privacy` (draft needing legal review), `sitemap.ts`, `robots.ts`.
- Added Vitest unit tests (`demo-filters.test.ts`, `waitlist.test.ts`) and Playwright E2E smoke test (`e2e/public-site.spec.ts`).
- Integrated Firebase Web SDK (`firebase` 13.5.1): `src/lib/firebase.ts` (SSR-safe singleton + `isSupported()` Analytics init), `src/components/firebase-analytics.tsx` mounted in `layout.tsx`, env placeholders in `.env.example`, and local config in gitignored `apps/web/.env.local`.
- Verified:
  - `tsc --noEmit` exit 0
  - `vitest run` 2 files, 10/10 tests passed (714ms)
  - `next build --webpack` exit 0 (all 11 routes generated, loaded `.env.local`)

## In Progress
- Phase 1 complete and ready for user review before Phase 2.

## Next (after Phase 1 review)
- Configure `DATABASE_URL` in `.env.local`, add `@prisma/adapter-pg` driver adapter required by Prisma 7 runtime, and run `prisma migrate dev`.
- Run Playwright E2E (`pnpm --filter @devhandoff/web test:e2e`) after installing browser binaries (`pnpm --filter @devhandoff/web exec playwright install chromium`).
- Run Lighthouse audit against the production build (`pnpm --filter @devhandoff/web start`) and record real scores.
- Begin Phase 2 only after user approval (sign-in, projects, report upload API, report page, approved/must-fix, revocable expiring share links).

## Known Issues / Not Yet Tested
- `next build` with default Turbopack hits a Windows sandbox junction-point `os error 5` for `@prisma/client`; `next build --webpack` succeeds cleanly.
- No PostgreSQL instance / `DATABASE_URL` configured yet, so `POST /api/waitlist` returns `503 DB_NOT_CONFIGURED` until a database and Prisma 7 adapter are wired.
- Playwright E2E and Lighthouse were not executed in this sandbox (no installed Chromium binary / no persistent host browser port).
