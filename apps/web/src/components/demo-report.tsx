"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  Check,
  Copy,
  FilterX,
  Search,
  Upload,
} from "lucide-react";
import { uploadReportSchema } from "@/lib/api-schemas";
import {
  buildCssFix,
  filterInspectorMismatches,
  type InspectorMismatch,
} from "@/lib/demo-filters";
import { evaluateScoreDisplay, formatScoreLabel } from "@/lib/scoring";

interface LoadedReport {
  frame: string;
  viewport: string;
  theme: "light" | "dark";
  score: number | null;
  coverage: number;
  mismatches: InspectorMismatch[];
}

export function DemoReport() {
  const [rawInput, setRawInput] = useState("");
  const [report, setReport] = useState<LoadedReport | null>(null);
  const [error, setError] = useState("");
  const [severity, setSeverity] = useState<"all" | "MUST_FIX" | "WARNING">("all");
  const [query, setQuery] = useState("");
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  function parseAndLoad(text: string) {
    setError("");
    let json: unknown;
    try {
      json = JSON.parse(text);
    } catch {
      setError("Invalid JSON. Please provide a valid DevHandoff report JSON file.");
      return;
    }
    const parsed = uploadReportSchema.safeParse(json);
    if (!parsed.success) {
      setError(
        parsed.error.issues[0]?.message ??
          "JSON does not match the DevHandoff report schema."
      );
      return;
    }
    setReport({
      frame: parsed.data.frame,
      viewport: parsed.data.viewport,
      theme: parsed.data.theme,
      score: parsed.data.score ?? null,
      coverage: parsed.data.coverage,
      mismatches: parsed.data.mismatches,
    });
    setSeverity("all");
    setQuery("");
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setRawInput(text);
    parseAndLoad(text);
  }

  const filtered = useMemo(() => {
    if (!report) return [];
    return filterInspectorMismatches(report.mismatches, { severity, query });
  }, [report, severity, query]);

  async function copyCss(item: InspectorMismatch, idx: number) {
    try {
      await navigator.clipboard.writeText(buildCssFix(item));
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx((c) => (c === idx ? null : c)), 1600);
    } catch {
      // ignore clipboard errors
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-[var(--text)]">Load a report JSON</h2>
            <p className="text-xs text-[var(--text-muted)]">
              Parsed locally in your browser — nothing is uploaded.
            </p>
          </div>
          <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-xs font-medium text-[var(--text)] hover:border-[var(--accent)]">
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            Upload .json
            <input
              type="file"
              accept="application/json,.json"
              onChange={(e) => void handleFileChange(e)}
              className="sr-only"
            />
          </label>
        </div>

        <label htmlFor="report-json-input" className="sr-only">
          Report JSON payload
        </label>
        <textarea
          id="report-json-input"
          rows={5}
          value={rawInput}
          onChange={(e) => setRawInput(e.target.value)}
          placeholder='{"frame":"...","viewport":"1440x900","theme":"light","coverage":100,"score":100,"mismatches":[]}'
          className="w-full rounded-md border border-[var(--border)] bg-[var(--bg)] p-3 font-mono text-xs text-[var(--text)] placeholder:text-[var(--text-muted)]/60"
        />

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => parseAndLoad(rawInput)}
            className="inline-flex h-9 items-center rounded-md bg-[var(--accent)] px-4 text-xs font-medium text-[var(--accent-fg)] hover:bg-[var(--accent-hover)]"
          >
            Inspect report
          </button>
          {report ? (
            <button
              type="button"
              onClick={() => {
                setReport(null);
                setRawInput("");
                setError("");
              }}
              className="inline-flex h-9 items-center rounded-md border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text)]"
            >
              Clear
            </button>
          ) : null}
        </div>

        {error ? (
          <div role="alert" className="flex items-start gap-2 rounded-md border border-[var(--fail)]/30 bg-[var(--fail-soft)] px-3 py-2 text-xs text-[var(--fail)]">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        ) : null}
      </div>

      {!report ? (
        <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg)] px-6 py-12 text-center space-y-2">
          <p className="text-sm font-medium text-[var(--text)]">No report loaded</p>
          <p className="text-xs text-[var(--text-muted)]">
            Upload or paste a real DevHandoff report JSON above to filter mismatches and copy CSS fixes. No fake sample data is preloaded.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <p className="font-mono text-[11px] uppercase text-[var(--text-muted)]">Frame</p>
              <p className="mt-1 truncate font-mono text-sm font-semibold text-[var(--text)]">
                {report.frame}
              </p>
            </div>
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <p className="font-mono text-[11px] uppercase text-[var(--text-muted)]">Score</p>
              <p className="mt-1 font-mono text-xl font-semibold text-[var(--text)]">
                {formatScoreLabel(
                  evaluateScoreDisplay(report.score, report.coverage, report.mismatches.length)
                )}
              </p>
            </div>
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <p className="font-mono text-[11px] uppercase text-[var(--text-muted)]">Coverage</p>
              <p className="mt-1 font-mono text-xl font-semibold text-[var(--text)]">
                {report.coverage}%
              </p>
            </div>
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
              <p className="font-mono text-[11px] uppercase text-[var(--text-muted)]">Mismatches</p>
              <p className="mt-1 font-mono text-xl font-semibold text-[var(--text)]">
                {report.mismatches.length}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-end gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
            <div className="min-w-[220px] flex-1">
              <label htmlFor="demo-search" className="mb-1 block font-mono text-[11px] text-[var(--text-muted)]">
                Search
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" aria-hidden="true" />
                <input
                  id="demo-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Node, property, or token..."
                  className="h-9 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] pr-3 pl-8 text-sm text-[var(--text)]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="demo-severity" className="mb-1 block font-mono text-[11px] text-[var(--text-muted)]">
                Severity
              </label>
              <select
                id="demo-severity"
                value={severity}
                onChange={(e) => setSeverity(e.target.value as "all" | "MUST_FIX" | "WARNING")}
                className="h-9 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 text-sm text-[var(--text)]"
              >
                <option value="all">All</option>
                <option value="MUST_FIX">Must fix</option>
                <option value="WARNING">Warning</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => {
                setSeverity("all");
                setQuery("");
              }}
              className="inline-flex h-9 items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text)]"
            >
              <FilterX className="h-3.5 w-3.5" aria-hidden="true" />
              Reset
            </button>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--bg)]">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-[var(--border)] bg-[var(--surface)] font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                <tr>
                  <th className="px-4 py-3">Node</th>
                  <th className="px-4 py-3">Property</th>
                  <th className="px-4 py-3">Expected</th>
                  <th className="px-4 py-3">Actual</th>
                  <th className="px-4 py-3">Severity</th>
                  <th className="px-4 py-3">Fix</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)] font-mono text-xs">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-[var(--text-muted)]">
                      No mismatches match your filters.
                    </td>
                  </tr>
                ) : (
                  filtered.map((item, idx) => (
                    <tr key={`${item.node}-${item.property}-${idx}`}>
                      <td className="px-4 py-3 font-medium text-[var(--text)]">{item.node}</td>
                      <td className="px-4 py-3 text-[var(--text-muted)]">{item.property}</td>
                      <td className="px-4 py-3 text-[var(--pass)]">{item.expected}</td>
                      <td className="px-4 py-3 text-[var(--fail)]">{item.actual}</td>
                      <td className="px-4 py-3">{item.severity}</td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => void copyCss(item, idx)}
                          className="inline-flex h-7 items-center gap-1 rounded border border-[var(--border)] px-2 text-[11px] hover:border-[var(--accent)]"
                        >
                          {copiedIdx === idx ? (
                            <>
                              <Check className="h-3 w-3 text-[var(--pass)]" aria-hidden="true" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" aria-hidden="true" />
                              Copy CSS
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
