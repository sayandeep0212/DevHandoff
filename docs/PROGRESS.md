# Progress

## Done
- **Phase 1 public site**: `/`, `/demo`, `/pricing`, `/sponsors`, `/docs`, `/privacy`, `sitemap.ts`, `robots.ts`, `POST /api/waitlist`.
- **Firebase Web SDK**: `firebase@13.5.1` wired via gitignored `apps/web/.env.local` and `.env.example` placeholders.
- **Phase 2 hosted app**:
  - Full Prisma schema (`WaitlistEntry`, `User`, `Team`, `Membership`, `Project`, `ApiToken`, `Report`, `Mismatch`, `Comment`, `ShareLink`) + `prisma generate`.
  - Auth & security: `scrypt` password hashing, HMAC-SHA256 `HttpOnly` session cookies, SHA-256 hashed upload tokens and expiring/revocable share links, server-side RBAC on every endpoint.
  - REST APIs: `/api/health`, `/api/auth/{register,login,logout,me}`, `/api/v1/projects`, `/api/v1/projects/[id]/tokens`, `/api/v1/reports`, `/api/v1/reports/[id]`, `/api/v1/reports/[id]/share-links`, `/api/v1/mismatches/[id]`.
  - UI pages: `/login`, `/register`, `/dashboard`, `/reports/[id]`.
- **Production readiness & CI/CD**:
  - Security headers in `next.config.ts`.
  - Multi-stage `apps/web/Dockerfile`.
  - GitHub Actions workflow `.github/workflows/ci.yml` (`verify` → `e2e` → conditional `deploy` when `VERCEL_TOKEN` secret is set).
- **Verified**:
  - `prisma generate` exit 0
  - `tsc --noEmit` exit 0
  - `vitest run` 3 files, 18/18 tests passed
  - `next build --webpack` exit 0 (25 routes generated)

## In Progress / Remaining for Live Deployment
- Provision PostgreSQL, set `DATABASE_URL` and `AUTH_SECRET` (16+ chars) in `apps/web/.env.local` (and hosting env vars), add `@prisma/adapter-pg` runtime adapter required by Prisma 7, and run `prisma migrate deploy`.
- Add GitHub repository secrets (`VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`) to activate the conditional `deploy` job in `.github/workflows/ci.yml`.
- Run Playwright E2E locally (after `playwright install chromium`) and Lighthouse audit in a browser.
- Gate Firebase Analytics behind an opt-in consent control to match `PRIVACY.md` before public launch.
