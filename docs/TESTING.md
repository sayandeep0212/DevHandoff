# Testing
- **Unit:** normalization, tolerances, color conversion, score, approval expiry.
- **Fixtures:** HTML pages with known deliberate mismatches; report precision and missed cases.
- **End to end:** Playwright loads the extension and runs the CLI on the same fixture; results must match.
- **Manual matrix:** desktop and mobile widths, light and dark, web fonts, Tailwind and plain CSS, login-gated page.
- **Security:** hostile layer names are escaped in reports and PR comments; expired share links are refused.
- **Release gate:** tests pass, no new extension permission without a documented reason.
