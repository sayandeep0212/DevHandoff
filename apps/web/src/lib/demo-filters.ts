export interface InspectorMismatch {
  node: string;
  property: string;
  expected: string;
  actual: string;
  token?: string;
  severity: "MUST_FIX" | "WARNING";
}

export interface InspectorFilters {
  severity: "all" | "MUST_FIX" | "WARNING";
  query: string;
}

export function filterInspectorMismatches(
  items: InspectorMismatch[],
  filters: InspectorFilters
): InspectorMismatch[] {
  const q = filters.query.trim().toLowerCase();

  return items.filter((item) => {
    if (filters.severity !== "all" && item.severity !== filters.severity) {
      return false;
    }
    if (q) {
      const haystack = [item.node, item.property, item.expected, item.actual, item.token ?? ""]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

export function buildCssFix(item: InspectorMismatch): string {
  const comment = item.token ? ` /* token: ${item.token} */` : "";
  return `${item.property}: ${item.expected};${comment}`;
}
