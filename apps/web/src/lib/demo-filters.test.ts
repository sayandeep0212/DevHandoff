import { describe, expect, it } from "vitest";
import {
  buildCssFix,
  filterInspectorMismatches,
  type InspectorMismatch,
} from "./demo-filters";

const TEST_ITEMS: InspectorMismatch[] = [
  {
    node: "header-cta",
    property: "background-color",
    expected: "#2563EB",
    actual: "#1E40AF",
    token: "brand/600",
    severity: "MUST_FIX",
  },
  {
    node: "card-wrap",
    property: "padding",
    expected: "32px",
    actual: "24px",
    severity: "WARNING",
  },
];

describe("filterInspectorMismatches", () => {
  it("returns all items when filters are default", () => {
    expect(filterInspectorMismatches(TEST_ITEMS, { severity: "all", query: "" })).toHaveLength(2);
  });

  it("filters by severity", () => {
    const result = filterInspectorMismatches(TEST_ITEMS, { severity: "MUST_FIX", query: "" });
    expect(result).toHaveLength(1);
    expect(result[0]?.node).toBe("header-cta");
  });

  it("filters by query across token and property", () => {
    const result = filterInspectorMismatches(TEST_ITEMS, { severity: "all", query: "brand/600" });
    expect(result).toHaveLength(1);
  });

  it("returns empty array when no items match", () => {
    expect(
      filterInspectorMismatches(TEST_ITEMS, { severity: "all", query: "nonexistent" })
    ).toEqual([]);
  });
});

describe("buildCssFix", () => {
  it("includes token comment when present", () => {
    expect(buildCssFix(TEST_ITEMS[0]!)).toBe(
      "background-color: #2563EB; /* token: brand/600 */"
    );
  });

  it("formats cleanly without token", () => {
    expect(buildCssFix(TEST_ITEMS[1]!)).toBe("padding: 32px;");
  });
});
