# Progress

## Done
- Mode A setup, `git init`, and initial docs commit (`fc68777`).
- Scaffolded pnpm workspace and `apps/web` (Next.js 16.5.3, React 19.3.1, TypeScript strict, Tailwind CSS 4.3.5, Zod, Prisma, Vitest, Playwright).
- Built CSS variable design tokens (light/dark themes, cobalt `#2563EB`/`#3B82F6` accent, reduced motion, visible focus).
- Built layout shell (`SiteHeader`, `SiteFooter`, `ThemeToggle`, skip link, metadata/OG baseline).
- Built landing page `/` with signature interactive Design-vs-Live comparison slider, clickable mismatch markers, CSS copy button, problem, 4-step flow, features, example report preview, FAQ accordion, and waitlist form UI.
- Verified with `tsc --noEmit` and `next build` (both exit 0, `/` prerendered statically).

## In Progress
- Stopped after landing page for user review before continuing to `/demo`.

## Next
1. `/demo` interactive sample report (filters, copy CSS or Tailwind, labeled sample data).
2. Waitlist API (`POST /api/waitlist`) + Prisma schema (`WaitlistEntry`, dedup, rate limit, honeypot, consent). Note: align `prisma` CLI version with `@prisma/client` 7.10.1.
3. Remaining public pages: `/pricing`, `/sponsors`, `/docs`, `/privacy`, `sitemap.ts`, `robots.ts`.
4. Vitest unit tests + Playwright E2E tests.
5. Responsive (360–1440px), accessibility, and real Lighthouse pass.

## Known Issues
- `pnpm add -D` finished installing packages but exited 1 due to pnpm v12 build-script approval (`esbuild@0.28.2`) and `prisma` skill approval prompt; run `pnpm approve-builds` before running Vitest if esbuild fails.
- `@prisma/client` installed at `7.10.1` while `prisma` CLI installed at `8.0.1`; align versions before running Prisma generate/migrate in Step 5.
- `next/font/google` could not fetch fonts in offline sandbox; replaced with system sans/mono stacks for deterministic builds.
- `/api/waitlist` is not implemented yet (form shows honest error message on 404).
- Sub-pages (`/demo`, `/pricing`, `/sponsors`, `/docs`, `/privacy`) are linked in header/footer and will be built next after review.
