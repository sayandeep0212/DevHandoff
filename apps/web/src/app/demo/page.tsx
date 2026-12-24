import type { Metadata } from "next";
import { DemoReport } from "@/components/demo-report";
import { SAMPLE_REPORT_META } from "@/lib/sample-report";

export const metadata: Metadata = {
  title: "Interactive Demo",
  description:
    "Explore an illustrative DevHandoff sample report with mismatch filters, token suggestions, and copyable CSS or Tailwind fixes.",
};

export default function DemoPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="mb-8 space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full border border-[var(--warn)]/40 bg-[var(--warn-soft)] px-3 py-1 font-mono text-[11px] font-medium text-[var(--warn)]">
          Sample data — illustrative fixture only
        </div>
        <h1 className="text-3xl font-semibold tracking-tight text-[var(--text)] sm:text-4xl">
          Interactive sample report
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
          Filter mismatches by category, severity, or status, preview approval toggles in local state, and copy CSS or Tailwind fixes. Snapshot:{" "}
          <code className="font-mono text-xs text-[var(--text)]">
            {SAMPLE_REPORT_META.snapshotPath}
          </code>{" "}
          ({SAMPLE_REPORT_META.frame}, {SAMPLE_REPORT_META.viewport}, {SAMPLE_REPORT_META.theme} theme).
        </p>
      </div>

      <DemoReport />
    </div>
  );
}
