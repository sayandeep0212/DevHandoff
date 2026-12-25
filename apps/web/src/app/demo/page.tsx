import type { Metadata } from "next";
import { DemoReport } from "@/components/demo-report";

export const metadata: Metadata = {
  title: "Report Inspector",
  description:
    "Upload or paste a DevHandoff report JSON file to inspect mismatches, filter by severity, and copy CSS fixes locally in your browser.",
};

export default function DemoPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="mb-8 space-y-3">
        <span className="inline-flex items-center rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 font-mono text-[11px] font-medium text-[var(--text-muted)]">
          Local JSON inspector · zero fake data
        </span>
        <h1 className="text-3xl font-semibold tracking-tight text-[var(--text)] sm:text-4xl">
          Report inspector
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
          Load a real DevHandoff report JSON file to filter mismatches by severity and copy CSS fixes. Everything runs in your browser.
        </p>
      </div>

      <DemoReport />
    </div>
  );
}
