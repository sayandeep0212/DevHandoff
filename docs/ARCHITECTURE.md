# Architecture

```mermaid
flowchart LR
  P[Figma plugin] --> S[design snapshot in repo]
  S --> E[Chrome extension]
  S --> C[CLI and Action]
  E --> K[core engine]
  C --> K
  K --> R[local report]
  R -->|opt-in upload| W[web app and database]
```

## Stack
TypeScript, pnpm workspaces, Manifest V3 extension (React, Vite), Playwright for CI rendering, Next.js, PostgreSQL, Zod schemas, Vitest.

## Layout
```
packages/core  packages/figma-plugin  packages/extension
packages/cli   packages/action        apps/web
```

## Element matching, in order
1. `data-dh="node-name"` attribute.
2. Saved manual pairing in `.devhandoff/map.json`.
3. Exact visible text plus element role.
4. Position and size similarity, marked low confidence and never failing CI.

## Normalization
Convert Figma values to CSS terms first: auto-layout padding and gap, line height, letter spacing percent to px, RGBA and opacity, shadow lists. Wait for fonts to load and disable animations before reading `getComputedStyle`.

## Key decisions
- `core` has no browser or network dependency, so extension and CI agree.
- CI runs on the customer's runner; our servers never fetch their URLs.
- AI is not in the MVP comparison path.
