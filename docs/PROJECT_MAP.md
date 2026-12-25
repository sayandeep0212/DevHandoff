# Project Map

DevHandoff catches design-to-code drift (Figma vs the live page).
Current model: **100% free** (no charges, no paid tiers), **no fake demo data**, backed by **Firebase Cloud Firestore** via `firebase-admin`.

## Stack
- Framework: Next.js 16.5.3 (App Router), React 19.3.1, TypeScript 7.1.2 (strict)
- Styling: Tailwind CSS 4.3.5 + CSS variable design tokens (light/dark, single cobalt accent)
- Database: Firebase Cloud Firestore (`firebase-admin` 14.7.0 server-only; strict default-deny `firestore.rules`)
- Analytics: Firebase Web SDK 13.5.1 (env-configured, SSR-safe)
- Auth & Crypto: Node `crypto.scrypt`, HMAC-SHA256 `HttpOnly` session cookies, SHA-256 token/share hashing
- Testing: Vitest 5.1.2 (unit), Playwright 1.66.1 (E2E)
- CI/CD: GitHub Actions (`.github/workflows/ci.yml`), Dockerfile (`apps/web/Dockerfile`)

## Run / Test Commands
- Dev: `pnpm --filter @devhandoff/web dev`
- Build: `pnpm --filter @devhandoff/web exec next build --webpack`
- Type check: `pnpm --filter @devhandoff/web typecheck`
- Unit tests: `pnpm --filter @devhandoff/web test`
- E2E tests: `pnpm --filter @devhandoff/web test:e2e`

## Routes (`apps/web`)
### Public
- `/` — landing page (CSS diff visualizer slider, problem, 4-step flow, features, API schema contract, FAQ, waitlist)
- `/demo` — local report JSON inspector (upload/paste real JSON, filter by severity, copy CSS; zero preloaded fake data)
- `/pricing` — 100% free ($0, no charges)
- `/sponsors`, `/docs`, `/privacy`, `/sitemap.xml`, `/robots.txt`
- `POST /api/waitlist` — Zod, atomic Firestore dedup, rate limit, honeypot, consent
- `GET /api/health` — readiness status (`database: "firestore"`, env config flags)

### Hosted App
- UI: `/login`, `/register`, `/dashboard`, `/reports/[id]` (member or `?share=<token>`)
- Auth: `POST /api/auth/{register,login,logout}`, `GET /api/auth/me`
- API v1: `GET/POST /api/v1/projects`, `GET/POST/DELETE /api/v1/projects/[id]/tokens`, `GET/POST /api/v1/reports`, `GET/DELETE /api/v1/reports/[id]`, `POST/DELETE /api/v1/reports/[id]/share-links`, `PATCH /api/v1/mismatches/[id]`

## Firestore Collections (server-only via `firebase-admin`)
`waitlist_entries`, `users`, `user_emails`, `teams`, `memberships`, `projects`, `api_tokens` (keyed by `tokenHash`), `reports`, `mismatches`, `comments`, `share_links` (keyed by `tokenHash`).

## Feature → Files
- Firebase config & rules → `firebase.json`, `.firebaserc`, `firestore.rules`, `firestore.indexes.json`
- Firestore server layer → `apps/web/src/lib/firestore-admin.ts`, `firestore-types.ts`, `auth.ts`, `http.ts`
- Firebase client SDK → `apps/web/src/lib/firebase.ts`, `components/firebase-analytics.tsx`
- Auth & crypto → `apps/web/src/lib/crypto.ts`, `api-schemas.ts`, `scoring.ts`
- Report inspector → `apps/web/src/app/demo/page.tsx`, `components/demo-report.tsx`, `lib/demo-filters.ts`
- CI/CD & container → `.github/workflows/ci.yml`, `apps/web/Dockerfile`
