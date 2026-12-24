import type {
  MismatchCategory,
  MismatchSeverity,
  MismatchStatus,
  SampleMismatch,
} from "./sample-report";

export interface DemoFilters {
  category: "all" | MismatchCategory;
  severity: "all" | MismatchSeverity;
  status: "all" | MismatchStatus;
  query: string;
}

export function filterMismatches(
  items: SampleMismatch[],
  filters: DemoFilters
): SampleMismatch[] {
  const q = filters.query.trim().toLowerCase();

  return items.filter((item) => {
    if (filters.category !== "all" && item.category !== filters.category) {
      return false;
    }
    if (filters.severity !== "all" && item.severity !== filters.severity) {
      return false;
    }
    if (filters.status !== "all" && item.status !== filters.status) {
      return false;
    }
    if (q) {
      const haystack = [
        item.nodeName,
        item.property,
        item.expected,
        item.actual,
        item.token ?? "",
        item.selector,
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

export function formatFixSnippet(
  item: SampleMismatch,
  mode: "css" | "tailwind"
): string {
  return mode === "css" ? item.cssFix : item.tailwindFix;
}
