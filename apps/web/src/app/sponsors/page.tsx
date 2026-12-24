import type { Metadata } from "next";
import Link from "next/link";
import { Check, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Sponsors",
  description:
    "How sponsorship supports open-source DevHandoff development, what sponsors receive, and how to get in touch.",
};

const BENEFITS = [
  "Logo placement in the repository README and this landing page",
  "A clearly labelled \"Sponsored by\" line on free hosted reports",
  "Release-note thanks when new versions ship",
];

const COMMITMENTS = [
  "No sponsor access to user data, repositories, or reports",
  "No sponsor ads inside the browser extension during initial releases",
  "Explicit user consent required before any promotional email",
  "Usage numbers shared only when opt-in and meaningful — never inflated",
];

export default function SponsorsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="space-y-3">
        <span className="inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 font-mono text-[11px] font-medium text-[var(--text-muted)]">
          Open-source sustainability · no committed sponsors yet
        </span>
        <h1 className="text-3xl font-semibold tracking-tight text-[var(--text)] sm:text-4xl">
          Sponsor DevHandoff
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
          DevHandoff&apos;s core engine, Figma plugin, Chrome extension, CLI, and GitHub Action are planned under the MIT license. Sponsorship is treated as a bonus that helps sustain maintenance once usage is visible.
        </p>
      </div>

      <div className="mt-10 grid gap-5 md:grid-cols-2">
        <section className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-6">
          <h2 className="text-lg font-semibold text-[var(--text)]">What sponsorship offers</h2>
          <ul className="mt-4 space-y-3 text-sm text-[var(--text-muted)]">
            {BENEFITS.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--pass)]" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[var(--accent-text)]" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-[var(--text)]">Our boundaries</h2>
          </div>
          <ul className="mt-4 space-y-3 text-sm text-[var(--text-muted)]">
            {COMMITMENTS.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="mt-8 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6">
        <h2 className="text-lg font-semibold text-[var(--text)]">Order of approach</h2>
        <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm text-[var(--text-muted)]">
          <li>GitHub Sponsors for individuals supporting open-source work.</li>
          <li>Dev-tool and design-system companies, once active usage is visible.</li>
          <li>Platform open-source programs, after reviewing current terms.</li>
        </ol>
      </section>

      <section className="mt-8 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-6">
        <h2 className="text-lg font-semibold text-[var(--text)]">Get in touch</h2>
        <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">
          We have no committed sponsors or partner logos today. If you would like to discuss a future 3-month sponsorship once pilots are live, leave a note via the waitlist or contact the maintainer through the repository once public.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href="/#waitlist"
            className="inline-flex h-10 items-center rounded-md bg-[var(--accent)] px-4 text-sm font-medium text-[var(--accent-fg)] hover:bg-[var(--accent-hover)]"
          >
            Join waitlist
          </Link>
          <Link
            href="/pricing"
            className="inline-flex h-10 items-center rounded-md border border-[var(--border-strong)] bg-[var(--bg)] px-4 text-sm font-medium text-[var(--text)] hover:bg-[var(--surface)]"
          >
            View planned pricing
          </Link>
        </div>
      </section>
    </div>
  );
}
