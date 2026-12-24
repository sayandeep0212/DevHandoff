"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  FileJson,
  FilterX,
  Search,
  XCircle,
} from "lucide-react";
import {
  SAMPLE_MISMATCHES,
  SAMPLE_REPORT_META,
  SCORE_WEIGHTS,
  type MismatchCategory,
  type MismatchSeverity,
  type MismatchStatus,
  type SampleMismatch,
} from "@/lib/sample-report";
import { filterMismatches, formatFixSnippet } from "@/lib/demo-filters";

const CATEGORIES: Array<"all" | MismatchCategory> = [
  "all",
  "color",
  "typography",
  "spacing",
  "size",
  "radius",
  "shadow",
];

function SeverityBadge({ severity }: { severity: MismatchSeverity }) {
  if (severity === "must-fix") {
    return (
      <span className="inline-flex items-center gap-1 rounded bg-[var(--fail-soft)] px-2 py-0.5 font-mono text-[11px] font-medium text-[var(--fail)]">
        <XCircle className="h-3 w-3" aria-hidden="true" />
        Must fix
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded bg-[var(--warn-soft)] px-2 py-0.5 font-mono text-[11px] font-medium text-[var(--warn)]">
      <AlertTriangle className="h-3 w-3" aria-hidden="true" />
      Warning
    </span>
  );
}

function StatusBadge({ status }: { status: MismatchStatus }) {
  if (status === "approved") {
    return (
      <span className="inline-flex items-center gap-1 rounded bg-[var(--pass-soft)] px-2 py-0.5 font-mono text-[11px] font-medium text-[var(--pass)]">
        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
        Approved
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-muted)]">
      Open
    </span>
  );
}

export function DemoReport() {
  const [items, setItems] = useState<SampleMismatch[]>(SAMPLE_MISMATCHES);
  const [category, setCategory] = useState<"all" | MismatchCategory>("all");
  const [severity, setSeverity] = useState<"all" | MismatchSeverity>("all");
  const [status, setStatus] = useState<"all" | MismatchStatus>("all");
  const [query, setQuery] = useState("");
  const [fixFormat, setFixFormat] = useState<"css" | "tailwind">("css");
  const [selectedId, setSelectedId] = useState<string>(SAMPLE_MISMATCHES[0]!.id);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const filtered = useMemo(
    () => filterMismatches(items, { category, severity, status, query }),
    [items, category, severity, status, query]
  );

  const selected = useMemo(
    () => filtered.find((i) => i.id === selectedId) ?? filtered[0] ?? null,
    [filtered, selectedId]
  );

  const openCount = items.filter((i) => i.status === "open").length;
  const mustFixOpenCount = items.filter(
    (i) => i.status === "open" && i.severity === "must-fix"
  ).length;
  const approvedCount = items.filter((i) => i.status === "approved").length;

  function resetFilters() {
    setCategory("all");
    setSeverity("all");
    setStatus("all");
    setQuery("");
  }

  function toggleStatus(id: string) {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, status: item.status === "open" ? "approved" : "open" }
          : item
      )
    );
  }

  async function copySnippet(item: SampleMismatch, mode: "css" | "tailwind") {
    const snippet = formatFixSnippet(item, mode);
    const key = `${item.id}-${mode}`;
    try {
      await navigator.clipboard.writeText(snippet);
      setCopiedKey(key);
      setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current));
      }, 1600);
    } catch {
      // Clipboard may be unavailable outside HTTPS / localhost.
    }
  }

  return (
    <div className="space-y-6">
      {/* Summary bar */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            Design score
          </p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[var(--text)]">
            {SAMPLE_REPORT_META.score}
            <span className="text-sm font-normal text-[var(--text-muted)]"> / 100</span>
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            Coverage
          </p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[var(--text)]">
            {SAMPLE_REPORT_META.coveragePercent}%
            <span className="ml-2 text-xs font-normal text-[var(--text-muted)]">
              ({SAMPLE_REPORT_META.matchedNodes}/{SAMPLE_REPORT_META.totalNodes})
            </span>
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            Open must-fix
          </p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[var(--fail)]">
            {mustFixOpenCount}
            <span className="ml-2 text-xs font-normal text-[var(--text-muted)]">
              of {openCount} open
            </span>
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
          <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            Approved exceptions
          </p>
          <p className="mt-1 font-mono text-2xl font-semibold text-[var(--pass)]">
            {approvedCount}
          </p>
        </div>
      </div>

      {/* Filters toolbar */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
        <div className="grid gap-3 md:grid-cols-12 md:items-end">
          <div className="md:col-span-4">
            <label htmlFor="demo-search" className="mb-1 block font-mono text-[11px] text-[var(--text-muted)]">
              Search element, property, or token
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                aria-hidden="true"
              />
              <input
                id="demo-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="cta-primary, padding, brand/600..."
                className="h-9 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] pr-3 pl-8 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)]/70"
              />
            </div>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="demo-category" className="mb-1 block font-mono text-[11px] text-[var(--text-muted)]">
              Category
            </label>
            <select
              id="demo-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as "all" | MismatchCategory)}
              className="h-9 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 text-sm text-[var(--text)] capitalize"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c === "all" ? "All categories" : c}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="demo-severity" className="mb-1 block font-mono text-[11px] text-[var(--text-muted)]">
              Severity
            </label>
            <select
              id="demo-severity"
              value={severity}
              onChange={(e) => setSeverity(e.target.value as "all" | MismatchSeverity)}
              className="h-9 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 text-sm text-[var(--text)]"
            >
              <option value="all">All severities</option>
              <option value="must-fix">Must fix</option>
              <option value="warning">Warning</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="demo-status" className="mb-1 block font-mono text-[11px] text-[var(--text-muted)]">
              Status
            </label>
            <select
              id="demo-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as "all" | MismatchStatus)}
              className="h-9 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 text-sm text-[var(--text)]"
            >
              <option value="all">All statuses</option>
              <option value="open">Open</option>
              <option value="approved">Approved</option>
            </select>
          </div>

          <div className="flex items-center gap-2 md:col-span-2 md:justify-end">
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-medium text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text)]"
            >
              <FilterX className="h-3.5 w-3.5" aria-hidden="true" />
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Main split view */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Mismatch list */}
        <div className="space-y-3 lg:col-span-7">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span className="font-mono">
              Showing {filtered.length} of {items.length} sample mismatches
            </span>
            <div className="inline-flex rounded-md border border-[var(--border)] bg-[var(--surface)] p-0.5 font-mono text-[11px]" role="group" aria-label="Copy snippet format">
              <button
                type="button"
                onClick={() => setFixFormat("css")}
                aria-pressed={fixFormat === "css"}
                className={`rounded px-2 py-1 transition-colors ${
                  fixFormat === "css"
                    ? "bg-[var(--bg)] text-[var(--text)] shadow-xs"
                    : "text-[var(--text-muted)] hover:text-[var(--text)]"
                }`}
              >
                CSS
              </button>
              <button
                type="button"
                onClick={() => setFixFormat("tailwind")}
                aria-pressed={fixFormat === "tailwind"}
                className={`rounded px-2 py-1 transition-colors ${
                  fixFormat === "tailwind"
                    ? "bg-[var(--bg)] text-[var(--text)] shadow-xs"
                    : "text-[var(--text-muted)] hover:text-[var(--text)]"
                }`}
              >
                Tailwind
              </button>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--surface)] px-6 py-12 text-center">
              <p className="text-sm font-medium text-[var(--text)]">
                No sample mismatches match these filters.
              </p>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Try clearing your search or resetting the category and status filters.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface)]"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <ul className="space-y-2.5">
              {filtered.map((item) => {
                const isSelected = selected?.id === item.id;
                const key = `${item.id}-${fixFormat}`;
                const isCopied = copiedKey === key;

                return (
                  <li key={item.id}>
                    <div
                      onClick={() => setSelectedId(item.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSelectedId(item.id);
                        }
                      }}
                      role="button"
                      tabIndex={0}
                      aria-pressed={isSelected}
                      className={`cursor-pointer rounded-xl border p-4 transition-colors ${
                        isSelected
                          ? "border-[var(--accent)] bg-[var(--accent-soft)]/30"
                          : "border-[var(--border)] bg-[var(--bg)] hover:border-[var(--border-strong)]"
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-[var(--text)]">
                            #{item.markerNumber} {item.nodeName}
                          </span>
                          <span className="rounded border border-[var(--border)] bg-[var(--surface)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)]">
                            {item.property}
                          </span>
                          <SeverityBadge severity={item.severity} />
                          <StatusBadge status={item.status} />
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            void copySnippet(item, fixFormat);
                          }}
                          className="inline-flex h-7 items-center gap-1 rounded border border-[var(--border)] bg-[var(--bg)] px-2 font-mono text-[11px] font-medium text-[var(--text)] hover:border-[var(--accent)] hover:text-[var(--accent-text)]"
                        >
                          {isCopied ? (
                            <>
                              <Check className="h-3 w-3 text-[var(--pass)]" aria-hidden="true" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" aria-hidden="true" />
                              Copy {fixFormat === "css" ? "CSS" : "TW"}
                            </>
                          )}
                        </button>
                      </div>

                      <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs">
                        <span className="text-[var(--pass)]">Expected: {item.expected}</span>
                        <span className="text-[var(--fail)]">Actual: {item.actual}</span>
                        <span className="text-[var(--text-muted)]">Δ {item.delta}</span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Detail inspector */}
        <aside aria-label="Selected mismatch details" className="lg:col-span-5">
          {selected ? (
            <div className="sticky top-20 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 space-y-5">
              <div className="flex items-start justify-between gap-2 border-b border-[var(--border)] pb-4">
                <div>
                  <div className="flex items-center gap-2 font-mono text-xs text-[var(--text-muted)]">
                    <FileJson className="h-3.5 w-3.5 text-[var(--accent-text)]" aria-hidden="true" />
                    <span>Node {selected.nodeId}</span>
                  </div>
                  <h2 className="mt-1 font-mono text-lg font-semibold text-[var(--text)]">
                    {selected.nodeName}
                  </h2>
                </div>
                <SeverityBadge severity={selected.severity} />
              </div>

              <dl className="grid grid-cols-2 gap-3 font-mono text-xs">
                <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3">
                  <dt className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                    Expected (Figma)
                  </dt>
                  <dd className="mt-1 break-all font-medium text-[var(--pass)]">
                    {selected.expected}
                  </dd>
                </div>
                <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3">
                  <dt className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                    Actual (Live)
                  </dt>
                  <dd className="mt-1 break-all font-medium text-[var(--fail)]">
                    {selected.actual}
                  </dd>
                </div>
                <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3">
                  <dt className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                    Token
                  </dt>
                  <dd className="mt-1 text-[var(--accent-text)]">
                    {selected.token ?? "—"}
                  </dd>
                </div>
                <div className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3">
                  <dt className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                    Match method
                  </dt>
                  <dd className="mt-1 text-[var(--text)]">
                    {selected.matchMethod} ({selected.confidence})
                  </dd>
                </div>
              </dl>

              <div className="space-y-3">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-medium text-[var(--text)]">CSS fix</span>
                    <button
                      type="button"
                      onClick={() => void copySnippet(selected, "css")}
                      className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--accent-text)] hover:underline"
                    >
                      {copiedKey === `${selected.id}-css` ? "Copied" : "Copy CSS"}
                    </button>
                  </div>
                  <pre className="overflow-x-auto rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3 font-mono text-xs text-[var(--text)]">
                    {selected.cssFix}
                  </pre>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-medium text-[var(--text)]">Tailwind fix</span>
                    <button
                      type="button"
                      onClick={() => void copySnippet(selected, "tailwind")}
                      className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--accent-text)] hover:underline"
                    >
                      {copiedKey === `${selected.id}-tailwind` ? "Copied" : "Copy Tailwind"}
                    </button>
                  </div>
                  <pre className="overflow-x-auto rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3 font-mono text-xs text-[var(--text)]">
                    {selected.tailwindFix}
                  </pre>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
                <button
                  type="button"
                  onClick={() => toggleStatus(selected.id)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--bg)] px-3.5 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface-subtle)]"
                >
                  {selected.status === "open" ? "Mark approved (demo)" : "Reopen (demo)"}
                </button>
                <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                  Local state only
                </span>
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--surface)] p-6 text-center text-xs text-[var(--text-muted)]">
              Select a mismatch to inspect expected vs actual values and copy a fix.
            </div>
          )}
        </aside>
      </div>

      {/* Formula footer */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 font-mono text-[11px] text-[var(--text-muted)]">
        <span className="font-semibold text-[var(--text)]">Score formula:</span>{" "}
        100 × passed weight ÷ checked weight · Weights:{" "}
        {Object.entries(SCORE_WEIGHTS)
          .map(([k, v]) => `${k} ${v}`)
          .join(", ")}
        . Below 70% coverage, reports display &ldquo;incomplete&rdquo;.
      </div>
    </div>
  );
}
