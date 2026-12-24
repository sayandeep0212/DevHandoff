import { describe, expect, it } from "vitest";
import { SAMPLE_MISMATCHES } from "./sample-report";
import { filterMismatches, formatFixSnippet } from "./demo-filters";

describe("filterMismatches", () => {
  it("returns all items when filters are default", () => {
    const result = filterMismatches(SAMPLE_MISMATCHES, {
      category: "all",
      severity: "all",
      status: "all",
      query: "",
    });
    expect(result).toHaveLength(SAMPLE_MISMATCHES.length);
  });

  it("filters by category and severity", () => {
    const result = filterMismatches(SAMPLE_MISMATCHES, {
      category: "color",
      severity: "must-fix",
      status: "all",
      query: "",
    });
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((i) => i.category === "color" && i.severity === "must-fix")).toBe(true);
  });

  it("filters by search query across token and property", () => {
    const result = filterMismatches(SAMPLE_MISMATCHES, {
      category: "all",
      severity: "all",
      status: "all",
      query: "brand/600",
    });
    expect(result).toHaveLength(1);
    expect(result[0]?.nodeName).toBe("cta-primary");
  });

  it("returns empty array when no items match", () => {
    const result = filterMismatches(SAMPLE_MISMATCHES, {
      category: "all",
      severity: "all",
      status: "all",
      query: "non-existent-node-xyz",
    });
    expect(result).toEqual([]);
  });
});

describe("formatFixSnippet", () => {
  it("returns CSS and Tailwind fix snippets", () => {
    const item = SAMPLE_MISMATCHES[0]!;
    expect(formatFixSnippet(item, "css")).toBe(item.cssFix);
    expect(formatFixSnippet(item, "tailwind")).toBe(item.tailwindFix);
  });
});
