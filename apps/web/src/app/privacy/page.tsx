import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy (Draft)",
  description:
    "Draft privacy notice for DevHandoff. Needs legal review before public launch.",
};

const PRIVACY_POINTS = [
  {
    title: "Local-first comparison",
    body: "Comparison runs locally in your browser or inside your CI runner. Our servers do not fetch your localhost or staging URLs.",
  },
  {
    title: "Opt-in report uploads",
    body: "Upload happens only when a user chooses to share a report. Uploaded data can include computed styles, element names, selectors, and an optional screenshot.",
  },
  {
    title: "Screenshots off by default",
    body: "Screenshots can contain personal or sensitive data, so screenshot capture and upload are disabled by default.",
  },
  {
    title: "Opt-in telemetry",
    body: "Telemetry is strictly opt-in and contains no URLs or page text.",
  },
  {
    title: "Waitlist data",
    body: "When you join the waitlist on this website, we store your email address, optional role, and consent timestamp solely to notify you about DevHandoff updates.",
  },
  {
    title: "Deletion & contact",
    body: "Users can delete uploaded reports and accounts. For privacy requests or questions, contact PRIVACY_EMAIL (placeholder — configure before launch).",
  },
];

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="space-y-3">
        <span className="inline-flex items-center rounded-full border border-[var(--warn)]/40 bg-[var(--warn-soft)] px-3 py-1 font-mono text-[11px] font-medium text-[var(--warn)]">
          Draft — needs legal review before launch
        </span>
        <h1 className="text-3xl font-semibold tracking-tight text-[var(--text)] sm:text-4xl">
          Privacy notice
        </h1>
        <p className="text-sm leading-relaxed text-[var(--text-muted)]">
          Summarized directly from{" "}
          <code className="font-mono text-xs text-[var(--text)]">PRIVACY.md</code>. This document is a working draft and has not yet undergone legal review.
        </p>
      </div>

      <div className="mt-8 divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--bg)]">
        {PRIVACY_POINTS.map((point) => (
          <section key={point.title} className="p-5 sm:p-6">
            <h2 className="text-base font-semibold text-[var(--text)]">{point.title}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-muted)]">{point.body}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
