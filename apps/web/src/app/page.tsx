import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  EyeOff,
  FileJson,
  GitPullRequest,
  Lock,
  ScanEye,
  SlidersHorizontal,
  Sparkles,
  Tag,
} from "lucide-react";
import { HeroComparisonSlider } from "@/components/hero-comparison-slider";
import { FaqAccordion } from "@/components/faq-accordion";
import { WaitlistSection } from "@/components/waitlist-section";
import { SAMPLE_MISMATCHES, SAMPLE_REPORT_META, SCORE_WEIGHTS } from "@/lib/sample-report";

const STEPS = [
  {
    num: "01",
    title: "Export frame from Figma",
    desc: "Select a frame and run the planned Figma plugin to export a validated *.design.json snapshot.",
    code: ".devhandoff/pricing.design.json",
  },
  {
    num: "02",
    title: "Commit it to your repo",
    desc: "Keep the design contract versioned alongside your front-end code and token mappings.",
    code: "git add .devhandoff/",
  },
  {
    num: "03",
    title: "Compare locally",
    desc: "Inspect localhost or staging with the Chrome extension or CLI. Zero network requests to your app.",
    code: "npx devhandoff check --url http://localhost:3000/pricing",
  },
  {
    num: "04",
    title: "Review on the pull request",
    desc: "A GitHub Action posts one updating comment with drift score, coverage, and new must-fix items.",
    code: "approvals.json keeps exceptions quiet",
  },
];

const FEATURES = [
  {
    icon: ScanEye,
    title: "Property-level diffs",
    desc: "Checks spacing, size, typography, color, radius, and shadow with configurable tolerances.",
  },
  {
    icon: Tag,
    title: "Design token suggestions",
    desc: "Maps exported Figma variables to your CSS custom properties via devhandoff.config.json.",
  },
  {
    icon: Code2,
    title: "Copy CSS or Tailwind",
    desc: "Each mismatch includes a ready-to-paste fix for both plain CSS and Tailwind classes.",
  },
  {
    icon: SlidersHorizontal,
    title: "Deterministic matching",
    desc: "Matches by data-dh attribute, saved map, text + role, then geometry (marked low confidence).",
  },
  {
    icon: Lock,
    title: "Local-first privacy",
    desc: "Comparisons run on your machine or CI runner. Uploading reports is strictly opt-in.",
  },
  {
    icon: CheckCircle2,
    title: "Expiring approvals",
    desc: "Approved exceptions expire automatically if either the design value or live value changes.",
  },
];

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="border-b border-[var(--border)] bg-[var(--bg)]">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:py-20">
          <div className="space-y-6 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 font-mono text-xs text-[var(--text-muted)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" aria-hidden="true" />
              Design-to-code drift checks · in planning
            </div>

            <h1 className="text-4xl font-semibold tracking-tight text-[var(--text)] sm:text-5xl lg:leading-[1.08]">
              Your tests check logic. This checks the design.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[var(--text-muted)] sm:text-lg">
              Export a Figma frame once, commit it to your repo, and catch spacing, type, color, radius, and shadow drift on your live page and every pull request.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/demo"
                className="inline-flex h-11 items-center gap-2 rounded-md bg-[var(--accent)] px-5 text-sm font-medium text-[var(--accent-fg)] transition-colors hover:bg-[var(--accent-hover)]"
              >
                Explore sample report
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href="#waitlist"
                className="inline-flex h-11 items-center rounded-md border border-[var(--border-strong)] bg-[var(--bg)] px-5 text-sm font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface)]"
              >
                Join waitlist
              </a>
            </div>

            <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3 font-mono text-xs text-[var(--text-muted)]">
              <span className="text-[var(--accent-text)]">$</span>{" "}
              <span className="text-[var(--text)]">
                npx devhandoff check --url http://localhost:3000/pricing --design .devhandoff/pricing.design.json
              </span>
              <span className="ml-2 inline-block rounded border border-[var(--border)] bg-[var(--bg)] px-1.5 py-0.5 text-[10px] uppercase tracking-wider">
                Planned CLI
              </span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <HeroComparisonSlider />
          </div>
        </div>
      </section>

      {/* Problem */}
      <section aria-labelledby="problem-heading" className="border-b border-[var(--border)] bg-[var(--surface)] py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl space-y-2">
            <p className="font-mono text-xs font-medium uppercase tracking-wider text-[var(--accent-text)]">
              The problem
            </p>
            <h2 id="problem-heading" className="text-2xl font-semibold tracking-tight text-[var(--text)] sm:text-3xl">
              Visual drift is usually caught late, by eye.
            </h2>
            <p className="text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
              Unit and E2E tests pass while padding slips by 8px, a heading drops a step, or a hard-coded hex replaces a token.
            </p>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <article className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-5">
              <EyeOff className="h-5 w-5 text-[var(--accent-text)]" aria-hidden="true" />
              <h3 className="mt-3 text-base font-semibold text-[var(--text)]">Manual design QA</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-muted)]">
                Reviewers bounce between Figma inspect panels and browser DevTools on every PR, catching issues after merge.
              </p>
            </article>
            <article className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-5">
              <Sparkles className="h-5 w-5 text-[var(--accent-text)]" aria-hidden="true" />
              <h3 className="mt-3 text-base font-semibold text-[var(--text)]">Noisy pixel diffs</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-muted)]">
                Screenshot diffs break on font smoothing or dynamic text and never say which token or CSS property drifted.
              </p>
            </article>
            <article className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-5">
              <GitPullRequest className="h-5 w-5 text-[var(--accent-text)]" aria-hidden="true" />
              <h3 className="mt-3 text-base font-semibold text-[var(--text)]">Lost exceptions</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-muted)]">
                Intentional tweaks approved in Slack or comments get forgotten and flagged again on the next review.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* 4-step flow */}
      <section aria-labelledby="flow-heading" className="border-b border-[var(--border)] bg-[var(--bg)] py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl space-y-2">
            <p className="font-mono text-xs font-medium uppercase tracking-wider text-[var(--accent-text)]">
              How it works
            </p>
            <h2 id="flow-heading" className="text-2xl font-semibold tracking-tight text-[var(--text)] sm:text-3xl">
              Four steps from Figma frame to PR check.
            </h2>
          </div>

          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step) => (
              <li
                key={step.num}
                className="flex flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5"
              >
                <div>
                  <span className="font-mono text-xs font-semibold text-[var(--accent-text)]">
                    {step.num}
                  </span>
                  <h3 className="mt-2 text-base font-semibold text-[var(--text)]">{step.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-muted)]">{step.desc}</p>
                </div>
                <div className="mt-4 overflow-x-auto rounded border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 font-mono text-[11px] text-[var(--text-muted)]">
                  {step.code}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Features */}
      <section aria-labelledby="features-heading" className="border-b border-[var(--border)] bg-[var(--surface)] py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl space-y-2">
            <p className="font-mono text-xs font-medium uppercase tracking-wider text-[var(--accent-text)]">
              Built for front-end teams
            </p>
            <h2 id="features-heading" className="text-2xl font-semibold tracking-tight text-[var(--text)] sm:text-3xl">
              Actionable diffs, not red pixels.
            </h2>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <article key={title} className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-5">
                <div className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-[var(--border)] bg-[var(--surface)] text-[var(--accent-text)]">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
                <h3 className="mt-3 text-base font-semibold text-[var(--text)]">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-muted)]">{desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Example report preview */}
      <section aria-labelledby="report-heading" className="border-b border-[var(--border)] bg-[var(--bg)] py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <p className="font-mono text-xs font-medium uppercase tracking-wider text-[var(--accent-text)]">
                Example report
              </p>
              <h2 id="report-heading" className="text-2xl font-semibold tracking-tight text-[var(--text)] sm:text-3xl">
                Score, coverage, and exact fixes in one view.
              </h2>
              <p className="text-sm text-[var(--text-muted)]">
                Illustrative sample fixture for <code className="font-mono text-xs text-[var(--text)]">{SAMPLE_REPORT_META.snapshotPath}</code>. Below 70% coverage, reports display &ldquo;incomplete&rdquo; instead of a score.
              </p>
            </div>
            <Link
              href="/demo"
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--bg)] px-3.5 text-sm font-medium text-[var(--text)] hover:bg-[var(--surface)]"
            >
              Open interactive demo
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] card-elevated">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] bg-[var(--bg)] px-5 py-4">
              <div className="flex items-center gap-2 font-mono text-xs text-[var(--text-muted)]">
                <FileJson className="h-4 w-4 text-[var(--accent-text)]" aria-hidden="true" />
                <span>{SAMPLE_REPORT_META.frame}</span>
                <span>·</span>
                <span>{SAMPLE_REPORT_META.viewport}</span>
              </div>
              <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
                <span className="rounded bg-[var(--accent-soft)] px-2 py-1 font-semibold text-[var(--accent-text)]">
                  Score {SAMPLE_REPORT_META.score}/100
                </span>
                <span className="rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-[var(--text)]">
                  Coverage {SAMPLE_REPORT_META.coveragePercent}% ({SAMPLE_REPORT_META.matchedNodes}/{SAMPLE_REPORT_META.totalNodes})
                </span>
                <span className="rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-1 uppercase text-[10px] tracking-wider text-[var(--text-muted)]">
                  Sample data
                </span>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="border-b border-[var(--border)] bg-[var(--surface)] font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  <tr>
                    <th scope="col" className="px-5 py-3">Element</th>
                    <th scope="col" className="px-4 py-3">Property</th>
                    <th scope="col" className="px-4 py-3">Expected</th>
                    <th scope="col" className="px-4 py-3">Actual</th>
                    <th scope="col" className="px-4 py-3">Token</th>
                    <th scope="col" className="px-5 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)] bg-[var(--bg)] font-mono text-xs">
                  {SAMPLE_MISMATCHES.slice(0, 4).map((item) => (
                    <tr key={item.id}>
                      <td className="px-5 py-3 font-medium text-[var(--text)]">{item.nodeName}</td>
                      <td className="px-4 py-3 text-[var(--text-muted)]">{item.property}</td>
                      <td className="px-4 py-3 text-[var(--pass)]">{item.expected}</td>
                      <td className="px-4 py-3 text-[var(--fail)]">{item.actual}</td>
                      <td className="px-4 py-3 text-[var(--accent-text)]">{item.token ?? "—"}</td>
                      <td className="px-5 py-3">
                        <span
                          className={`inline-flex rounded px-2 py-0.5 text-[11px] font-medium ${
                            item.severity === "must-fix"
                              ? "bg-[var(--fail-soft)] text-[var(--fail)]"
                              : "bg-[var(--warn-soft)] text-[var(--warn)]"
                          }`}
                        >
                          {item.severity === "must-fix" ? "Must fix" : "Warning"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-[var(--border)] bg-[var(--surface)] px-5 py-3 font-mono text-[11px] text-[var(--text-muted)]">
              <span>Weights:</span>
              {Object.entries(SCORE_WEIGHTS).map(([key, weight]) => (
                <span key={key}>
                  {key} {weight}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section aria-labelledby="faq-heading" className="bg-[var(--bg)] py-16 sm:py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <div className="mb-8 space-y-2 text-center">
            <p className="font-mono text-xs font-medium uppercase tracking-wider text-[var(--accent-text)]">
              FAQ
            </p>
            <h2 id="faq-heading" className="text-2xl font-semibold tracking-tight text-[var(--text)] sm:text-3xl">
              Common questions
            </h2>
          </div>
          <FaqAccordion />
        </div>
      </section>

      {/* Waitlist */}
      <WaitlistSection />
    </>
  );
}
