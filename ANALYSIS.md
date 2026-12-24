# Idea analysis (researched 24 December 2026)

## Ratings
Judgement scores, not measurements.

| Area | Original /10 | With repositioning /10 | Reason |
|---|---|---|---|
| Problem strength | 8 | 8 | Real, repeated friction |
| Uniqueness | 3 | 6 | Core comparison already exists |
| Developer demand, next few years | 6 | 7 | AI-written UI needs checking; AI plus Figma access may also reduce drift |
| Daily use | 4 | 6 | Manual checks are occasional; CI runs on every PR |
| Technical feasibility | 6 | 6 | Element matching is hard |
| Marketing potential | 6 | 7 | Before/after demos are easy to show |
| Revenue potential | 4 | 5 | Cheap and free rivals |
| Sponsorship potential | 3 | 4 | Needs real adoption first |
| Portfolio and career value | 9 | 9 | Extension, plugin, CI, SaaS |
| **Overall** | **5.5** | **7** | |

## Competitors
| Tool | What it covers |
|---|---|
| [Uiprobe](https://www.uiprobe.io/about) | Property-level Figma vs live comparison, extension, web app, shareable reports |
| [OverlayQA](https://overlayqa.com/features/visual-comparison/) | Overlay, AI comparison, token checks, issue tracking, client review links |
| [inspecta](https://inspecta.design/) | Figma vs live, token comparison, CSS editing |
| [Over.fig](https://chromewebstore.google.com/detail/overfig-%E2%80%93-compare-design/fdaaofemfibdjpjmkfmifjlpfekcjadm) | Overlay and style inspection |
| [Figma Design Reviewer](https://chromewebstore.google.com/detail/figma-design-reviewer/ogjlkanfhafljffdanlgcejmikdeneik) | Overlay and inspect with PrimeVue tokens |

"Overlay plus mismatch list plus share link" is not enough to stand out.

## Where to differentiate
1. **Design snapshots in Git.** Reviewed and versioned like tests.
2. **PR gate.** Fail only on *new* drift, not old debt.
3. **Approval memory.** Accepted exceptions live in the repo.
4. **Token-first fixes.** Suggest `var(--brand-600)` when the mapping is known.

The products above were not tested hands-on, so verify these gaps before building.

## Main risks
| Risk | Response |
|---|---|
| Figma REST limits: View and Collab seats get only a small monthly quota | Export through a plugin, no REST calls in CI |
| Variables REST API is limited to Enterprise | Read variables in the plugin |
| Wrong element matching causes false alarms | Explicit IDs, confidence levels, coverage figure |
| Figma or a rival ships the same thing | Stay open, repo-based and tool-neutral |
| Dynamic content and logins in CI | Fixtures, ignore rules, run inside the user's own pipeline |
| Generic name | Check domain, GitHub, npm, store and trademarks |

## Validate before building
Interview 10 developers and 5 designers, and hand-run a drift report on 3 real pages. Continue if at least 5 teams want it on their PRs and at least 2 say they would pay.
