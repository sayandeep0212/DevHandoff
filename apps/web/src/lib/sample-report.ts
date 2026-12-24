export type MismatchCategory =
  | "color"
  | "typography"
  | "spacing"
  | "size"
  | "radius"
  | "shadow";

export type MismatchSeverity = "must-fix" | "warning";
export type MismatchStatus = "open" | "approved";

export interface SampleMismatch {
  id: string;
  markerNumber: number;
  nodeId: string;
  nodeName: string;
  selector: string;
  category: MismatchCategory;
  property: string;
  expected: string;
  actual: string;
  delta: string;
  token?: string;
  cssVar?: string;
  cssFix: string;
  tailwindFix: string;
  severity: MismatchSeverity;
  status: MismatchStatus;
  matchMethod: "data-dh" | "map.json" | "text+role" | "geometry";
  confidence: "high" | "medium" | "low";
  /** Position on the hero comparison card (percentage 0-100). */
  markerPosition: { x: number; y: number };
}

export const SCORE_WEIGHTS: Record<MismatchCategory, number> = {
  color: 3,
  typography: 3,
  spacing: 2,
  size: 2,
  radius: 1,
  shadow: 1,
};

export const SAMPLE_REPORT_META = {
  frame: "Pricing / Desktop",
  snapshotPath: ".devhandoff/pricing.design.json",
  viewport: "1440 × 900",
  theme: "light",
  matchedNodes: 18,
  totalNodes: 20,
  coveragePercent: 90,
  score: 82,
  label: "Illustrative sample fixture",
} as const;

export const SAMPLE_MISMATCHES: SampleMismatch[] = [
  {
    id: "m-cta-bg",
    markerNumber: 1,
    nodeId: "12:40",
    nodeName: "cta-primary",
    selector: '[data-dh="cta-primary"]',
    category: "color",
    property: "background-color",
    expected: "#2563EB",
    actual: "#1E40AF",
    delta: "wrong shade",
    token: "brand/600",
    cssVar: "--brand-600",
    cssFix: "background-color: var(--brand-600); /* #2563EB */",
    tailwindFix: "bg-blue-600",
    severity: "must-fix",
    status: "open",
    matchMethod: "data-dh",
    confidence: "high",
    markerPosition: { x: 64, y: 76 },
  },
  {
    id: "m-heading-size",
    markerNumber: 2,
    nodeId: "12:14",
    nodeName: "plan-title",
    selector: '[data-dh="plan-title"]',
    category: "typography",
    property: "font-size",
    expected: "28px",
    actual: "24px",
    delta: "-4px",
    token: "text/heading-md",
    cssVar: "--text-heading-md",
    cssFix: "font-size: 28px; /* var(--text-heading-md) */",
    tailwindFix: "text-[28px]",
    severity: "must-fix",
    status: "open",
    matchMethod: "text+role",
    confidence: "high",
    markerPosition: { x: 35, y: 21 },
  },
  {
    id: "m-card-padding",
    markerNumber: 3,
    nodeId: "12:08",
    nodeName: "pricing-card",
    selector: '[data-dh="pricing-card"]',
    category: "spacing",
    property: "padding",
    expected: "32px",
    actual: "24px",
    delta: "-8px",
    token: "space/8",
    cssVar: "--space-8",
    cssFix: "padding: 32px; /* var(--space-8) */",
    tailwindFix: "p-8",
    severity: "must-fix",
    status: "open",
    matchMethod: "data-dh",
    confidence: "high",
    markerPosition: { x: 11, y: 49 },
  },
  {
    id: "m-cta-radius",
    markerNumber: 4,
    nodeId: "12:40",
    nodeName: "cta-primary",
    selector: '[data-dh="cta-primary"]',
    category: "radius",
    property: "border-radius",
    expected: "8px",
    actual: "16px",
    delta: "+8px",
    token: "radius/md",
    cssVar: "--radius-md",
    cssFix: "border-radius: 8px; /* var(--radius-md) */",
    tailwindFix: "rounded-lg",
    severity: "warning",
    status: "open",
    matchMethod: "data-dh",
    confidence: "high",
    markerPosition: { x: 28, y: 80 },
  },
  {
    id: "m-card-shadow",
    markerNumber: 5,
    nodeId: "12:08",
    nodeName: "pricing-card",
    selector: '[data-dh="pricing-card"]',
    category: "shadow",
    property: "box-shadow",
    expected: "0 8px 24px -8px rgba(15, 23, 42, 0.14)",
    actual: "none",
    delta: "missing",
    token: "elevation/card",
    cssVar: "--elevation-card",
    cssFix: "box-shadow: 0 8px 24px -8px rgba(15, 23, 42, 0.14);",
    tailwindFix: "shadow-[0_8px_24px_-8px_rgba(15,23,42,0.14)]",
    severity: "warning",
    status: "approved",
    matchMethod: "map.json",
    confidence: "high",
    markerPosition: { x: 89, y: 63 },
  },
  {
    id: "m-price-lineheight",
    markerNumber: 6,
    nodeId: "12:22",
    nodeName: "price-value",
    selector: '[data-dh="price-value"]',
    category: "typography",
    property: "line-height",
    expected: "40px",
    actual: "36px",
    delta: "-4px",
    token: "leading/display-sm",
    cssVar: "--leading-display-sm",
    cssFix: "line-height: 40px;",
    tailwindFix: "leading-10",
    severity: "warning",
    status: "open",
    matchMethod: "text+role",
    confidence: "medium",
    markerPosition: { x: 45, y: 38 },
  },
];

export const HERO_MARKERS = SAMPLE_MISMATCHES.slice(0, 5);
