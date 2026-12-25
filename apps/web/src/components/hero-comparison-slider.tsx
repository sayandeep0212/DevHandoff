"use client";

import { useRef, useState } from "react";
import { Check, MoveHorizontal } from "lucide-react";

interface DiffSpec {
  id: string;
  markerNumber: number;
  label: string;
  property: string;
  designValue: string;
  liveValue: string;
  position: { x: number; y: number };
}

const VISUAL_SPECS: DiffSpec[] = [
  {
    id: "padding",
    markerNumber: 1,
    label: "card",
    property: "padding",
    designValue: "32px",
    liveValue: "24px",
    position: { x: 11, y: 49 },
  },
  {
    id: "font-size",
    markerNumber: 2,
    label: "heading",
    property: "font-size",
    designValue: "28px",
    liveValue: "24px",
    position: { x: 35, y: 22 },
  },
  {
    id: "background-color",
    markerNumber: 3,
    label: "cta",
    property: "background-color",
    designValue: "#2563EB",
    liveValue: "#1E40AF",
    position: { x: 64, y: 76 },
  },
  {
    id: "border-radius",
    markerNumber: 4,
    label: "cta",
    property: "border-radius",
    designValue: "8px",
    liveValue: "16px",
    position: { x: 28, y: 78 },
  },
];

function PreviewSurface({ variant }: { variant: "design" | "live" }) {
  const isDesign = variant === "design";

  return (
    <div className="flex h-full w-full items-center justify-center p-4 sm:p-6">
      <div
        className="w-full max-w-[350px] rounded-xl border border-[var(--border)] bg-[var(--bg)] text-[var(--text)]"
        style={{
          padding: isDesign ? "32px" : "24px",
          boxShadow: isDesign
            ? "0 8px 24px -8px rgba(15, 23, 42, 0.16)"
            : "none",
        }}
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
            {isDesign ? "Design spec" : "Live CSS"}
          </span>
          <span className="font-mono text-[10px] text-[var(--text-muted)]">
            padding: {isDesign ? "32px" : "24px"}
          </span>
        </div>

        <p
          className="font-semibold tracking-tight text-[var(--text)]"
          style={{
            fontSize: isDesign ? "28px" : "24px",
            lineHeight: isDesign ? "34px" : "30px",
          }}
        >
          Component diff
        </p>

        <p className="mt-2 text-sm text-[var(--text-muted)]">
          Drag the divider to compare design tokens against rendered CSS properties.
        </p>

        <ul className="mt-4 space-y-1.5 text-xs text-[var(--text-muted)]">
          <li className="flex items-center gap-2">
            <Check className="h-3.5 w-3.5 text-[var(--pass)]" aria-hidden="true" />
            <span>Free for every developer and team</span>
          </li>
          <li className="flex items-center gap-2">
            <Check className="h-3.5 w-3.5 text-[var(--pass)]" aria-hidden="true" />
            <span>Stored in Firebase Cloud Firestore</span>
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
            Inspect properties
          </div>
        </div>
      </div>
    </div>
  );
}

export function HeroComparisonSlider() {
  const [split, setSplit] = useState(50);
  const [selected, setSelected] = useState<DiffSpec>(VISUAL_SPECS[2]!);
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

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] card-elevated overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--bg)] px-4 py-2.5 text-xs">
        <span className="font-mono text-[var(--text-muted)]">CSS diff visualizer</span>
        <span className="rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
          Interactive preview
        </span>
      </div>

      <div
        ref={stageRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="relative h-[340px] w-full select-none bg-tech-grid sm:h-[360px] touch-none cursor-ew-resize"
      >
        <div className="absolute inset-0">
          <PreviewSurface variant="live" />
        </div>

        <div
          className="absolute inset-0"
          style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
          aria-hidden="true"
        >
          <PreviewSurface variant="design" />
        </div>

        <div
          className="pointer-events-none absolute top-0 bottom-0 z-10 w-[2px] bg-[var(--accent)]"
          style={{ left: `${split}%`, transform: "translateX(-50%)" }}
          aria-hidden="true"
        >
          <div className="absolute top-1/2 left-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[var(--accent)] bg-[var(--bg)] text-[var(--accent-text)] shadow-sm">
            <MoveHorizontal className="h-4 w-4" aria-hidden="true" />
          </div>
        </div>

        {VISUAL_SPECS.map((marker) => {
          const isActive = marker.id === selected.id;
          return (
            <button
              key={marker.id}
              type="button"
              onClick={() => setSelected(marker)}
              aria-label={`Inspect ${marker.label} ${marker.property}`}
              aria-pressed={isActive}
              style={{
                left: `${marker.position.x}%`,
                top: `${marker.position.y}%`,
              }}
              className={`absolute z-20 flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full font-mono text-[11px] font-bold transition-transform hover:scale-110 ${
                isActive
                  ? "bg-[var(--accent)] text-[var(--accent-fg)] ring-4 ring-[var(--accent-soft)]"
                  : "border border-[var(--accent)] bg-[var(--bg)] text-[var(--accent-text)]"
              }`}
            >
              {marker.markerNumber}
            </button>
          );
        })}
      </div>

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

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] bg-[var(--surface)] px-4 py-3 font-mono text-[11px]">
        <span className="font-semibold text-[var(--text)]">
          #{selected.markerNumber} {selected.label} · {selected.property}
        </span>
        <div className="flex items-center gap-3">
          <span className="text-[var(--pass)]">Design: {selected.designValue}</span>
          <span className="text-[var(--fail)]">Live: {selected.liveValue}</span>
        </div>
      </div>
    </div>
  );
}
