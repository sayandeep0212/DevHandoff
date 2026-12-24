# Security
Report vulnerabilities privately to SECURITY_EMAIL, not in public issues. Target acknowledgement: 3 working days.

## Rules for the codebase
- Least-privilege extension permissions (`activeTab` where possible); no remotely hosted code.
- Tokens are never committed or logged; server stores only hashes.
- Escape all design and page text.
- Do not expose upload tokens to untrusted fork pull requests.
