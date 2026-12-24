# Data formats and API

## Snapshot: `.devhandoff/<page>.design.json`
```json
{
  "schema": 1,
  "frame": "Pricing / Desktop",
  "viewport": { "width": 1440, "height": 900 },
  "theme": "light",
  "nodes": [{
    "id": "12:40", "name": "cta-primary", "text": "Start free",
    "box": { "x": 96, "y": 420, "w": 160, "h": 44 },
    "style": { "fontSize": 16, "background": "#2563EB", "radius": 8 },
    "tokens": { "background": "brand/600" }
  }]
}
```

## Config: `devhandoff.config.json`
```json
{
  "pages": [{ "url": "/pricing", "design": ".devhandoff/pricing.design.json" }],
  "tokens": { "brand/600": "--brand-600" },
  "tolerance": { "spacing": 1 },
  "ignore": [".timestamp"],
  "failOn": "new-must-fix"
}
```

## Approvals: `.devhandoff/approvals.json`
Each entry: node id, property, approved value, design value, approver, reason, date. It expires if either value changes.

## Database (hosted)
`users`, `teams`, `memberships(role)`, `projects`, `reports(score, coverage, commit, viewport, theme)`, `mismatches(node, property, expected, actual, severity, status)`, `comments`, `api_tokens(hash)`.

## HTTP API
| Method | Path | Use | Access |
|---|---|---|---|
| POST | `/api/v1/reports` | Upload report | Project token |
| GET | `/api/v1/reports/:id` | View | Member or share link |
| PATCH | `/api/v1/mismatches/:id` | Approve or must fix | Designer or admin |
| DELETE | `/api/v1/reports/:id` | Delete | Admin |

Share links are random, revocable, expiring and view-only. Approving requires sign-in. Errors return `{ "error": { "code", "message" } }`.
