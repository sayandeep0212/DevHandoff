# Product requirements

## MVP scope
| ID | Requirement | Accepted when |
|---|---|---|
| F1 | Plugin exports a selected frame | JSON passes schema validation |
| F2 | Extension loads a snapshot | Works on localhost and HTTPS |
| F3 | Element matching | Auto match, manual re-pair, confidence shown |
| F4 | Compare spacing, size, font, color, radius, shadow | Expected and actual shown |
| F5 | Copy fix | CSS and Tailwind |
| F6 | Token suggestion | Uses exported variable and project mapping |
| F7 | CLI check | JSON output and non-zero exit on new must-fix drift |
| F8 | GitHub Action | One updating PR comment |
| F9 | Baseline and approvals | Approved items stay hidden until design or value changes |

**Later:** hosted reports and roles, history, breakpoints and dark mode in one run, Linear and Jira export, Storybook support.
**Out of scope:** generating whole pages, pixel-diff testing, native mobile.

## Score
`score = 100 × passed weight ÷ checked weight`

Weights: color 3, typography 3, spacing 2, size 2, radius 1, shadow 1. Show **coverage** (matched design elements ÷ all design elements) beside the score. Below 70% coverage, show "incomplete" instead of a score. With no checks, show "not scored".

## Default tolerances
Spacing and size 1px, font size 0px, color exact after sRGB conversion, radius 1px, shadow 1px per value. All configurable.

## Non-functional
- A 200-element page compares in under 2 seconds in the extension.
- No page data leaves the machine unless the user shares a report.
- Keyboard-accessible UI; severity is never shown by color alone.

## Success measures
Weekly repositories running a check, false-positive rate under 5%, share of mismatches fixed, teams with a second active user.
