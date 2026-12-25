# Progress

## Done
- **100% Free positioning**: Updated `/pricing` ($0, no charges, no paid tiers), `/sponsors`, `/`, and footer to reflect zero charges for users and teams.
- **Removed fake demo data**:
  - Removed `apps/web/src/lib/sample-report.ts` and `apps/web/src/lib/db.ts`.
  - Replaced hardcoded report rows on `/demo` with a real local JSON Report Inspector (upload/paste JSON, Zod-validated, filter by severity, copy CSS, clean empty state).
  - Updated hero comparison slider to a clean CSS property diff visualizer (no fake `$29` price or fake `Score 82`).
  - Replaced fake report table on `/` with the real `POST /api/v1/reports` JSON contract.
- **Migrated database to Firebase Cloud Firestore (`devhandoff-96996`)**:
  - Installed `firebase-admin@14.7.0` and built `src/lib/firestore-admin.ts` + `src/lib/firestore-types.ts`.
  - Created `firebase.json`, `.firebaserc`, strict default-deny `firestore.rules`, and `firestore.indexes.json` (via `firestore-rules-author` subagent).
  - Migrated all API routes (`/api/waitlist`, `/api/health`, `/api/auth/*`, `/api/v1/*`) and Server Components (`/dashboard`, `/reports/[id]`) to Firestore.
  - Updated `.env.example`, `next.config.ts`, `Dockerfile`, and `.github/workflows/ci.yml`.
- **Verified**:
  - Zero stray references to `sample-report`, `@prisma/client`, `$29`, or `$99` in `apps/web/src`.
  - `tsc --noEmit` exit 0
  - `vitest run --cache=false` 3 files, 19/19 tests passed
  - `next build --webpack` exit 0 (all 25 routes generated)

## Remaining for Live Production Launch
- Enable Cloud Firestore in the Firebase Console (`devhandoff-96996`).
- Deploy rules & indexes: `npx firebase-tools deploy --only firestore:rules,firestore:indexes`.
- Generate a Firebase Admin Service Account key (Project Settings → Service Accounts) and set `FIREBASE_SERVICE_ACCOUNT_KEY` + strong `AUTH_SECRET` (32+ chars) + `APP_URL` in `apps/web/.env.local` and your hosting environment (e.g., Vercel). Never commit the service account key!
- Add GitHub secrets (`VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`) to activate the CI/CD `deploy` job.
- Replace `PRIVACY_EMAIL` and `SECURITY_EMAIL` placeholders and run Playwright E2E + Lighthouse against the live HTTPS URL.
