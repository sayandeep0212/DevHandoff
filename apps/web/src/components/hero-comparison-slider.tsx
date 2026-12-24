"use client";

import { useRef, useState } from "react";
import { Check, Copy, MoveHorizontal, Sparkles } from "lucide-react";
import { HERO_MARKERS, SAMPLE_REPORT_META, type SampleMismatch } from "@/lib/sample-report";

function CardPreview({ variant }: { variant: "design" | "live" }) {
  const isDesign = variant === "design";

  return (
    <div className="flex h-full w-full items-center justify-center p-4 sm:p-6">
      <div
        className="w-full max-w-[360px] rounded-xl border border-[var(--border)] bg-[var(--bg)] text-[var(--text)]"
        style={{
          padding: isDesign ? "32px" : "24px",
          boxShadow: isDesign
            ? "0 8px 24px -8px rgba(15, 23, 42, 0.16)"
            : "none",
        }}
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 font-mono text-[11px] font-medium text-[var(--text-muted)]">
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            Team plan
          </span>
          <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
            {isDesign ? "Figma" : "Live DOM"}
          </span>
        </div>

        <h3
          className="font-semibold tracking-tight text-[var(--text)]"
          style={{
            fontSize: isDesign ? "28px" : "24px",
            lineHeight: isDesign ? "34px" : "30px",
          }}
        >
          Design QA in CI
        </h3>

        <p className="mt-1.5 text-sm text-[var(--text-muted)]">
          Catch spacing, type, color, radius, and shadow drift before merge.
        </p>

        <div className="mt-5 flex items-baseline gap-1.5">
          <span className="font-mono text-3xl font-bold tracking-tight text-[var(--text)]">
            $29
          </span>
          <span className="text-xs text-[var(--text-muted)]">/ month (planned)</span>
        </div>

        <ul className="mt-4 space-y-2 text-xs text-[var(--text-muted)]">
          <li className="flex items-center gap-2">
            <Check className="h-3.5 w-3.5 text-[var(--pass)]" aria-hidden="true" />
            <span>Hosted reports and history</span>
          </li>
          <li className="flex items-center gap-2">
            <Check className="h-3.5 w-3.5 text-[var(--pass)]" aria-hidden="true" />
            <span>Designer-approved exceptions</span>
          </li>
        </ul>

        <div className="mt-6">
          <div
            className="flex h-11 w-full items-center justify-center text-sm font-semibold text-white"
            style={{
              backgroundColor: isDesign ? "#2563EB" : "#1E40AF",
              borderRadius: isDesign ? "8px" : "16px",
            }}
          >
            Start free
          </div>
        </div>
      </div>
    </div>
  );
}

export function HeroComparisonSlider() {
  const [split, setSplit] = useState(50);
  const [selected, setSelected] = useState<SampleMismatch>(HERO_MARKERS[0]!);
  const [copied, setCopied] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  function updateFromClientX(clientX: number) {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const raw = ((clientX - rect.left) / rect.width) * 100;
    setSplit(Math.min(92, Math.max(8, Math.round(raw))));
  }

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if ((e.target as HTMLElement).closest("button")) return;
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  }

  function handlePointerUp() {
    draggingRef.current = false;
  }

  async function copyCssFix() {
    try {
      await navigator.clipboard.writeText(selected.cssFix);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard may be unavailable in non-HTTPS contexts.
    }
  }

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] card-elevated overflow-hidden">
      {/* Window chrome */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-xs">
        <div className="flex items-center gap-2 font-mono text-[var(--text-muted)]">
          <span className="inline-block h-2 w-2 rounded-full bg-[var(--accent)]" aria-hidden="true" />
          <span className="truncate">{SAMPLE_REPORT_META.frame}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
            {SAMPLE_REPORT_META.label}
          </span>
          <span className="font-mono text-[11px] font-semibold text-[var(--text)]">
            Score {SAMPLE_REPORT_META.score}
          </span>
        </div>
      </div>

      {/* Interactive split stage */}
      <div
        ref={stageRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="relative h-[370px] w-full select-none bg-tech-grid sm:h-[390px] touch-none cursor-ew-resize"
      >
        {/* Right / Bottom layer: Live DOM */}
        <div className="absolute inset-0">
          <CardPreview variant="live" />
        </div>

        {/* Left / Top layer: Figma design snapshot clipped by slider */}
        <div
          className="absolute inset-0"
          style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
          aria-hidden="true"
        >
          <CardPreview variant="design" />
        </div>

        {/* Corner mode labels */}
        <div className="pointer-events-none absolute top-3 left-3 rounded border border-[var(--accent)] bg-[var(--bg)]/95 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--accent-text)]">
          Design (Figma)
        </div>
        <div className="pointer-events-none absolute top-3 right-3 rounded border border-[var(--border-strong)] bg-[var(--bg)]/95 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          Live (Browser)
        </div>

        {/* Divider line + handle */}
        <div
          className="pointer-events-none absolute top-0 bottom-0 z-10 w-[2px] bg-[var(--accent)]"
          style={{ left: `${split}%`, transform: "translateX(-50%)" }}
          aria-hidden="true"
        >
          <div className="absolute top-1/2 left-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[var(--accent)] bg-[var(--bg)] text-[var(--accent-text)] shadow-sm">
            <MoveHorizontal className="h-4 w-4" aria-hidden="true" />
          </div>
        </div>

        {/* Mismatch markers */}
        {HERO_MARKERS.map((marker) => {
          const isActive = marker.id === selected.id;
          return (
            <button
              key={marker.id}
              type="button"
              onClick={() => setSelected(marker)}
              aria-label={`Inspect mismatch ${marker.markerNumber}: ${marker.nodeName} ${marker.property}`}
              aria-pressed={isActive}
              style={{
                left: `${marker.markerPosition.x}%`,
                top: `${marker.markerPosition.y}%`,
              }}
              className={`absolute z-20 flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full font-mono text-[11px] font-bold transition-transform hover:scale-110 ${
                isActive
                  ? "bg-[var(--accent)] text-[var(--accent-fg)] ring-4 ring-[var(--accent-soft)]"
                  : marker.severity === "must-fix"
                    ? "border border-[var(--fail)] bg-[var(--bg)] text-[var(--fail)]"
                    : "border border-[var(--warn)] bg-[var(--bg)] text-[var(--warn)]"
              }`}
            >
              {marker.markerNumber}
            </button>
          );
        })}
      </div>

      {/* Accessible range control for keyboard & screen readers */}
      <div className="flex items-center gap-3 border-t border-[var(--border)] bg-[var(--bg)] px-4 py-2">
        <label htmlFor="hero-diff-slider" className="font-mono text-[11px] text-[var(--text-muted)] whitespace-nowrap">
          Compare
        </label>
        <input
          id="hero-diff-slider"
          type="range"
          min={8}
          max={92}
          value={split}
          onChange={(e) => setSplit(Number(e.target.value))}
          aria-label="Design versus live comparison slider"
          className="h-1.5 w-full cursor-pointer accent-[var(--accent)]"
        />
        <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)] w-9 text-right">
          {split}%
        </span>
      </div>

      {/* Selected mismatch readout */}
      <div className="border-t border-[var(--border)] bg-[var(--surface)] px-4 py-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-mono font-semibold text-[var(--text)]">
                #{selected.markerNumber} {selected.nodeName}
              </span>
              <span className="rounded border border-[var(--border)] bg-[var(--bg)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)]">
                {selected.property}
              </span>
              <span
                className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-medium ${
                  selected.severity === "must-fix"
                    ? "bg-[var(--fail-soft)] text-[var(--fail)]"
                    : "bg-[var(--warn-soft)] text-[var(--warn)]"
                }`}
              >
                {selected.severity === "must-fix" ? "Must fix" : "Warning"}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px]">
              <span className="text-[var(--pass)]">Expected: {selected.expected}</span>
              <span className="text-[var(--fail)]">Actual: {selected.actual}</span>
              {selected.token ? (
                <span className="text-[var(--accent-text)]">Token: {selected.token}</span>
              ) : null}
            </div>
          </div>

          <button
            type="button"
            onClick={copyCssFix}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--bg)] px-2.5 font-mono text-[11px] font-medium text-[var(--text)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent-text)]"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[var(--pass)]" aria-hidden="true" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                Copy CSS
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
