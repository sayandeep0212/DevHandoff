import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  EyeOff,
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
    title: "Copy CSS fixes",
    desc: "Every mismatch in the inspector generates a ready-to-paste CSS declaration with its token comment.",
  },
  {
    icon: SlidersHorizontal,
    title: "Deterministic matching",
    desc: "Matches by data-dh attribute, saved map, text + role, then geometry (marked low confidence).",
  },
  {
    icon: Lock,
    title: "Local-first privacy",
    desc: "Comparisons run on your machine or CI runner. Uploading reports to Firestore is strictly opt-in.",
  },
  {
    icon: CheckCircle2,
    title: "Expiring approvals",
    desc: "Approved exceptions expire automatically if either the design value or live value changes.",
  },
];

const REPORT_SCHEMA_EXAMPLE = `{
  "frame": "<frame name>",
  "viewport": "1440x900",
  "theme": "light",
  "coverage": 100,
  "score": 100,
  "mismatches": [
    {
      "node": "<element name>",
      "property": "background-color",
      "expected": "<design value>",
      "actual": "<live value>",
      "token": "<optional token>",
      "severity": "MUST_FIX"
    }
  ]
}`;

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="border-b border-[var(--border)] bg-[var(--bg)]">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:py-20">
          <div className="space-y-6 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--pass)]/40 bg-[var(--pass-soft)] px-3 py-1 font-mono text-xs text-[var(--pass)]">
              Free for everyone · no charges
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
                Open report inspector
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/register"
                className="inline-flex h-11 items-center rounded-md border border-[var(--border-strong)] bg-[var(--bg)] px-5 text-sm font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface)]"
              >
                Create free workspace
              </Link>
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
              Unit and E2E tests pass while padding slips, a heading drops a step, or a hard-coded hex replaces a design token.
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

      {/* Real report payload schema */}
      <section aria-labelledby="schema-heading" className="border-b border-[var(--border)] bg-[var(--bg)] py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <p className="font-mono text-xs font-medium uppercase tracking-wider text-[var(--accent-text)]">
                Report API contract
              </p>
              <h2 id="schema-heading" className="text-2xl font-semibold tracking-tight text-[var(--text)] sm:text-3xl">
                Upload real reports to Firebase Firestore.
              </h2>
              <p className="text-sm text-[var(--text-muted)]">
                POST this JSON shape to <code className="font-mono text-xs text-[var(--text)]">/api/v1/reports</code> using a project bearer token, or inspect it locally in <code className="font-mono text-xs text-[var(--text)]">/demo</code>.
              </p>
            </div>
            <Link
              href="/demo"
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--bg)] px-3.5 text-sm font-medium text-[var(--text)] hover:bg-[var(--surface)]"
            >
              Open report inspector
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <pre className="mt-6 overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 font-mono text-xs text-[var(--text)]">
            {REPORT_SCHEMA_EXAMPLE}
          </pre>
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
