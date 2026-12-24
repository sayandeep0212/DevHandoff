# Project Map

DevHandoff catches design-to-code drift (Figma vs the live page).
Current scope: website Phase 1 (public site) + Phase 2 (auth, projects, hosted reports, approvals, share links) + CI/CD pipeline.

## Stack
- Framework: Next.js 16.5.3 (App Router), React 19.3.1, TypeScript 7.1.2 (strict)
- Styling: Tailwind CSS 4.3.5 + CSS variable design tokens (light/dark, single cobalt accent)
- Data & Validation: PostgreSQL + Prisma 7.10.1 (`@prisma/client` + CLI aligned), Zod 4.6.7
- Auth & Crypto: Node `crypto.scrypt`, HMAC-SHA256 signed `HttpOnly` session cookies, SHA-256 token/share hashing
- Analytics: Firebase Web SDK 13.5.1 (env-configured, SSR-safe)
- Testing: Vitest 5.1.2 (unit), Playwright 1.66.1 (E2E)
- CI/CD: GitHub Actions (`.github/workflows/ci.yml`), Dockerfile (`apps/web/Dockerfile`)

## Run / Test Commands
- Dev: `pnpm --filter @devhandoff/web dev`
- Build: `pnpm --filter @devhandoff/web exec next build --webpack`
- Type check: `pnpm --filter @devhandoff/web typecheck`
- Unit tests: `pnpm --filter @devhandoff/web test`
- E2E tests: `pnpm --filter @devhandoff/web test:e2e`
- Prisma generate: `pnpm --filter @devhandoff/web exec prisma generate`

## Routes (`apps/web`)
### Phase 1 — Public site
- `/`, `/demo`, `/pricing`, `/sponsors`, `/docs`, `/privacy`, `/sitemap.xml`, `/robots.txt`
- `POST /api/waitlist` — Zod, dedup, rate limit, honeypot, consent
- `GET /api/health` — readiness status (DB/auth env flags)

### Phase 2 — Hosted app
- UI: `/login`, `/register`, `/dashboard`, `/reports/[id]` (member or `?share=<token>`)
- Auth: `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- API v1: `GET/POST /api/v1/projects`, `GET/POST/DELETE /api/v1/projects/[id]/tokens`, `GET/POST /api/v1/reports`, `GET/DELETE /api/v1/reports/[id]`, `POST/DELETE /api/v1/reports/[id]/share-links`, `PATCH /api/v1/mismatches/[id]`

## Data Models (`apps/web/prisma/schema.prisma`)
- `WaitlistEntry`, `User`, `Team`, `Membership(Role)`, `Project`, `ApiToken(tokenHash)`, `Report`, `Mismatch(MismatchSeverity, MismatchStatus)`, `Comment`, `ShareLink(tokenHash, expiresAt, revokedAt)`

## Feature → Files
- Tokens & theme → `apps/web/src/app/globals.css`, `layout.tsx`, `components/theme-toggle.tsx`
- Auth & crypto → `apps/web/src/lib/crypto.ts`, `auth.ts`, `api-schemas.ts`, `http.ts`
- Scoring → `apps/web/src/lib/scoring.ts`
- Firebase → `apps/web/src/lib/firebase.ts`, `components/firebase-analytics.tsx`
- CI/CD & container → `.github/workflows/ci.yml`, `apps/web/Dockerfile`
- Tests → `apps/web/src/lib/*.test.ts`, `apps/web/e2e/public-site.spec.ts`
