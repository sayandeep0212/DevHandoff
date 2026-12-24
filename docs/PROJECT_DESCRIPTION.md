# Project description

## One line
DevHandoff catches design-to-code drift before it merges.

## Short description
An open-source design QA toolkit that compares Figma frame snapshots with rendered web pages, suggests token-aware CSS or Tailwind fixes, and reports new mismatches on pull requests.

## Full description
Front-end teams often discover visual differences after code has merged. DevHandoff turns a design frame into a versioned test file. A Figma plugin exports layout, typography, color, radius, shadow and variable names. A shared comparison engine reads the browser's computed styles and reports what differs. Developers inspect results in a Chrome extension. A CLI and GitHub Action repeat the check for each viewport and theme. Designers review mismatches in a hosted report and approve intended differences.

## Users
- **Front-end developer:** wants exact fixes without switching tabs.
- **Product designer:** wants to see and sign off differences without reading code.
- **Design-system owner:** wants token misuse tracked across pages.
- **Agency lead:** wants a sign-off record for clients.

First target: small product teams and agencies using Figma, React and Tailwind.

## Principles
Deterministic first. Say when unsure. Local by default. Never claim a fix is safe without showing what it changes.
