import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Docs (In Development)",
  description:
    "Getting started guide for DevHandoff snapshot format, configuration, matching order, and planned CLI usage.",
};

const SNAPSHOT_EXAMPLE = `{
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
}`;

const CONFIG_EXAMPLE = `{
  "pages": [{ "url": "/pricing", "design": ".devhandoff/pricing.design.json" }],
  "tokens": { "brand/600": "--brand-600" },
  "tolerance": { "spacing": 1 },
  "ignore": [".timestamp"],
  "failOn": "new-must-fix"
}`;

export default function DocsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="space-y-3">
        <span className="inline-flex items-center rounded-full border border-[var(--warn)]/40 bg-[var(--warn-soft)] px-3 py-1 font-mono text-[11px] font-medium text-[var(--warn)]">
          In development — specification preview
        </span>
        <h1 className="text-3xl font-semibold tracking-tight text-[var(--text)] sm:text-4xl">
          Getting started
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
          The Figma plugin, Chrome extension, CLI, and GitHub Action are not shipped yet. This page documents the planned formats from{" "}
          <code className="font-mono text-xs text-[var(--text)]">docs/DATA_AND_API.md</code> and{" "}
          <code className="font-mono text-xs text-[var(--text)]">docs/ARCHITECTURE.md</code>.
        </p>
      </div>

      <div className="mt-10 space-y-8">
        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-[var(--text)]">1. Planned CLI command</h2>
          <pre className="overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 font-mono text-xs text-[var(--text)]">
{`npx devhandoff check --url http://localhost:3000/pricing --design .devhandoff/pricing.design.json`}
          </pre>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-[var(--text)]">
            2. Snapshot format: <code className="font-mono text-base">.devhandoff/&lt;page&gt;.design.json</code>
          </h2>
          <pre className="overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 font-mono text-xs text-[var(--text)]">
            {SNAPSHOT_EXAMPLE}
          </pre>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-[var(--text)]">
            3. Configuration: <code className="font-mono text-base">devhandoff.config.json</code>
          </h2>
          <pre className="overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 font-mono text-xs text-[var(--text)]">
            {CONFIG_EXAMPLE}
          </pre>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-[var(--text)]">4. Element matching order</h2>
          <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-[var(--text-muted)]">
            <li>
              Explicit <code className="font-mono text-xs text-[var(--text)]">data-dh=&quot;node-name&quot;</code> attribute on the DOM element.
            </li>
            <li>
              Saved manual pairing in <code className="font-mono text-xs text-[var(--text)]">.devhandoff/map.json</code>.
            </li>
            <li>Exact visible text plus element role.</li>
            <li>Position and size similarity (marked low confidence and never failing CI).</li>
          </ol>
        </section>

        <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <h2 className="text-base font-semibold text-[var(--text)]">Want to see how a report looks?</h2>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Explore the interactive sample report with filters and CSS/Tailwind copy buttons.
          </p>
          <Link
            href="/demo"
            className="mt-3 inline-flex h-9 items-center rounded-md bg-[var(--accent)] px-4 text-sm font-medium text-[var(--accent-fg)] hover:bg-[var(--accent-hover)]"
          >
            Open /demo
          </Link>
        </section>
      </div>
    </div>
  );
}
