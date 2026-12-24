# Instructions for AI coding agents
- Read `docs/PROJECT_MAP.md` and `docs/PROGRESS.md` first (subsequent sessions). Read `docs/PRD.md` and `docs/ARCHITECTURE.md` only as needed.
- TypeScript strict mode; validate external data with Zod.
- Keep `packages/core` pure: no DOM or network access.
- Every comparison rule needs a passing and a failing fixture.
- Build in roadmap order; do not add out-of-scope features.

## Rules for changes & fixes
- Restate the problem in one line. Ask one question only if blocked.
- Locate with `docs/PROJECT_MAP.md`, then targeted search (`rg "term" src/`).
- Read only relevant files (line ranges for large ones). Follow callers only as far as needed; search all users before changing shared code.
- Fix the root cause with the smallest change. No unrelated refactors, renames, or upgrades.
- Verify with the narrowest useful check (test file, type check, lint). Run full suite + build before release or after shared-code changes.
- After two failed attempts, stop and report what was tried and suspected.
- Wider scans are allowed only for project-wide causes; explain why first.

## Token discipline
- Do not print whole files; show changed parts only.
- Do not re-read unchanged files already in context.
- Limit command output (`| head`, `| tail -30`). Never open lockfiles, build output, or minified files.
- Reply with: what changed, which files, how verified, anything left (under 8 lines).
- Update `docs/PROGRESS.md` after each task; update `docs/PROJECT_MAP.md` only when structure changes.
