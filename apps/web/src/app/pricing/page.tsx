import type { Metadata } from "next";
import Link from "next/link";
import { Check } from "lucide-react";

export const metadata: Metadata = {
  title: "Pricing — Free",
  description:
    "DevHandoff is completely free to use. No paid tiers, no credit card, and no charges for individuals or teams.",
};

const INCLUDED = [
  "Core comparison engine (planned under MIT)",
  "Figma plugin snapshot exporter",
  "Chrome extension for localhost and HTTPS",
  "CLI check and GitHub Action PR comment",
  "Local approvals in .devhandoff/approvals.json",
  "Hosted reports, team workspaces, and project upload tokens",
  "Revocable, expiring view-only share links",
  "Designer and admin approval controls",
];

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="max-w-2xl space-y-3">
        <span className="inline-flex items-center rounded-full border border-[var(--pass)]/40 bg-[var(--pass-soft)] px-3 py-1 font-mono text-[11px] font-medium text-[var(--pass)]">
          Free for everyone
        </span>
        <h1 className="text-3xl font-semibold tracking-tight text-[var(--text)] sm:text-4xl">
          Zero charges. Free to use.
        </h1>
        <p className="text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
          We do not charge users or teams to use DevHandoff. There are no paid subscriptions, seat limits, or paywalled features.
        </p>
      </div>

      <article className="mt-10 rounded-xl border border-[var(--accent)] bg-[var(--surface)] p-6 sm:p-8 card-elevated">
        <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[var(--border)] pb-5">
          <div>
            <h2 className="text-xl font-semibold text-[var(--text)]">DevHandoff</h2>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              Full local, CI, and hosted workflow included.
            </p>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="font-mono text-4xl font-bold tracking-tight text-[var(--text)]">
              $0
            </span>
            <span className="text-xs text-[var(--text-muted)]">no charges</span>
          </div>
        </div>

        <ul className="mt-6 grid gap-3 text-sm text-[var(--text)] sm:grid-cols-2">
          {INCLUDED.map((feature) => (
            <li key={feature} className="flex items-start gap-2">
              <Check
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--pass)]"
                aria-hidden="true"
              />
              <span>{feature}</span>
            </li>
          ))}
        </ul>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/register"
            className="inline-flex h-10 items-center justify-center rounded-md bg-[var(--accent)] px-5 text-sm font-medium text-[var(--accent-fg)] transition-colors hover:bg-[var(--accent-hover)]"
          >
            Create free workspace
          </Link>
          <Link
            href="/demo"
            className="inline-flex h-10 items-center justify-center rounded-md border border-[var(--border-strong)] bg-[var(--bg)] px-5 text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-subtle)]"
          >
            Open report inspector
          </Link>
        </div>
      </article>

      <p className="mt-6 text-xs text-[var(--text-muted)]">
        Want to help sustain open-source hosting and maintenance? See{" "}
        <Link href="/sponsors" className="underline hover:text-[var(--text)]">
          optional sponsorship details
        </Link>
        .
      </p>
    </div>
  );
}
