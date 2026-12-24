# DevHandoff (working name)

**Design tests for your front end.** Export a Figma frame once, commit it to your repo, and check the live page against it in the browser and on every pull request.

> Status: planning. Nothing below is shipped yet.

## Why
Spacing, type, color, radius and shadow drift between design and build, and it is usually found late, by eye. DevHandoff reports each difference with the expected value, the actual value, the design token and a suggested fix.

## How it works
1. The designer selects a frame and runs the DevHandoff Figma plugin, which exports `*.design.json`.
2. The developer commits that file under `.devhandoff/`.
3. The Chrome extension or CLI compares it with a localhost or staging page.
4. A GitHub Action comments the drift score and new mismatches on the pull request.
5. The designer approves an exception or marks it "must fix". Approvals are saved, so they are not flagged again.

## Planned packages
| Package | Purpose | License |
|---|---|---|
| `core` | Matching, comparison, scoring | MIT |
| `figma-plugin` | Frame and token export | MIT |
| `extension` | Live inspection, copy fix | MIT |
| `cli` / `action` | CI checks | MIT |
| `web` | Hosted reports, history, teams | Commercial |

## Planned usage
```bash
npx devhandoff check --url http://localhost:3000/pricing --design .devhandoff/pricing.design.json
```

## Docs
[Analysis](docs/ANALYSIS.md) · [Project description](docs/PROJECT_DESCRIPTION.md) · [Requirements](docs/PRD.md) · [Architecture](docs/ARCHITECTURE.md) · [Data and API](docs/DATA_AND_API.md) · [Roadmap](docs/ROADMAP.md) · [Testing](docs/TESTING.md) · [Marketing](docs/MARKETING.md) · [Sponsors and pricing](docs/SPONSORSHIP.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Privacy](PRIVACY.md)
