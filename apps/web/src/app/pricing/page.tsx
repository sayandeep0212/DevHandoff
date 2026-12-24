import type { Metadata } from "next";
import Link from "next/link";
import { Check } from "lucide-react";

export const metadata: Metadata = {
  title: "Pricing (Planned)",
  description:
    "Planned pricing hypothesis for DevHandoff: Open source ($0), Team ($29/mo), and Business ($99/mo).",
};

const PLANS = [
  {
    name: "Open source",
    price: "$0",
    cadence: "forever",
    summary: "Run design checks locally and in CI under the MIT license.",
    features: [
      "Core comparison engine",
      "Figma plugin snapshot exporter",
      "Chrome extension for localhost and HTTPS",
      "CLI check and GitHub Action PR comment",
      "Local approvals in .devhandoff/approvals.json",
    ],
    cta: "Join waitlist",
    href: "/#waitlist",
    highlight: false,
  },
  {
    name: "Team",
    price: "$29",
    cadence: "per month, up to 5 users",
    summary: "Planned hosted workspace for shared reports and review history.",
    features: [
      "Everything in Open source",
      "Hosted design drift reports",
      "Shared designer approvals & must-fix states",
      "Revocable, expiring view-only share links",
      "Report history across commits",
    ],
    cta: "Follow launch",
    href: "/#waitlist",
    highlight: true,
  },
  {
    name: "Business",
    price: "$99",
    cadence: "per month",
    summary: "Planned tier for larger teams needing roles and longer retention.",
    features: [
      "Everything in Team",
      "More seats and team workspaces",
      "Role-based access controls",
      "Longer report retention",
      "Priority support options",
    ],
    cta: "Follow launch",
    href: "/#waitlist",
    highlight: false,
  },
];

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="max-w-2xl space-y-3">
        <span className="inline-flex items-center rounded-full border border-[var(--warn)]/40 bg-[var(--warn-soft)] px-3 py-1 font-mono text-[11px] font-medium text-[var(--warn)]">
          Planned pricing — hypothesis under interview validation
        </span>
        <h1 className="text-3xl font-semibold tracking-tight text-[var(--text)] sm:text-4xl">
          Simple pricing, open-source core.
        </h1>
        <p className="text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
          Nothing is billed or on sale yet. These plans are our current hypothesis from{" "}
          <code className="font-mono text-xs text-[var(--text)]">docs/SPONSORSHIP.md</code> and may change based on pilot team feedback.
        </p>
      </div>

      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {PLANS.map((plan) => (
          <article
            key={plan.name}
            className={`flex flex-col justify-between rounded-xl border p-6 ${
              plan.highlight
                ? "border-[var(--accent)] bg-[var(--surface)] card-elevated"
                : "border-[var(--border)] bg-[var(--bg)]"
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-[var(--text)]">{plan.name}</h2>
                <span className="rounded border border-[var(--border)] bg-[var(--bg)] px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                  Planned
                </span>
              </div>

              <div className="mt-4 flex items-baseline gap-1.5">
                <span className="font-mono text-3xl font-bold tracking-tight text-[var(--text)]">
                  {plan.price}
                </span>
                <span className="text-xs text-[var(--text-muted)]">{plan.cadence}</span>
              </div>

              <p className="mt-2 text-sm text-[var(--text-muted)]">{plan.summary}</p>

              <ul className="mt-6 space-y-2.5 text-sm text-[var(--text)]">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--pass)]"
                      aria-hidden="true"
                    />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              href={plan.href}
              className={`mt-8 inline-flex h-10 w-full items-center justify-center rounded-md text-sm font-medium transition-colors ${
                plan.highlight
                  ? "bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)]"
                  : "border border-[var(--border-strong)] bg-[var(--bg)] text-[var(--text)] hover:bg-[var(--surface)]"
              }`}
            >
              {plan.cta}
            </Link>
          </article>
        ))}
      </div>

      <p className="mt-8 text-xs text-[var(--text-muted)]">
        Interested in supporting the open-source packages instead? See{" "}
        <Link href="/sponsors" className="underline hover:text-[var(--text)]">
          sponsorship details
        </Link>
        .
      </p>
    </div>
  );
}
