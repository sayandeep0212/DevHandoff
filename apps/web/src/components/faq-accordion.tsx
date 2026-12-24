import { ChevronDown } from "lucide-react";

const FAQ_ITEMS = [
  {
    q: "How is this different from visual pixel-diff testing?",
    a: "Pixel diffs flag anti-aliasing, font rendering, and layout shifts without telling you which CSS rule is wrong. DevHandoff compares structured style properties (spacing, size, typography, color, radius, shadow) and reports the expected value, actual value, design token, and a suggested CSS or Tailwind fix.",
  },
  {
    q: "Does my page data leave my machine?",
    a: "No. Comparison runs locally in the Chrome extension or inside your CI runner. Our servers never fetch your staging or localhost URLs. Uploading a report for hosted sharing is strictly opt-in, and screenshots are off by default.",
  },
  {
    q: "How does DevHandoff match Figma layers to DOM elements?",
    a: "In deterministic order: (1) an explicit data-dh attribute, (2) a saved manual pairing in .devhandoff/map.json, (3) exact visible text plus element role, and (4) position and size similarity (marked low confidence and never failing CI).",
  },
  {
    q: "What happens when a designer intentionally approves a difference?",
    a: "Approvals are stored in .devhandoff/approvals.json with the design value, approved live value, approver, reason, and date. Approved items stay quiet until either value changes.",
  },
  {
    q: "What is shipped today?",
    a: "DevHandoff is currently in planning. This website and its interactive /demo page show illustrative sample data so you can evaluate the workflow before the Figma plugin, Chrome extension, and CLI ship.",
  },
  {
    q: "What will be open source?",
    a: "The core engine, Figma plugin, Chrome extension, CLI, and GitHub Action are planned under the MIT license. Hosted reports, team roles, and history are planned as a commercial web service.",
  },
];

export function FaqAccordion() {
  return (
    <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--bg)]">
      {FAQ_ITEMS.map((item) => (
        <details key={item.q} className="group px-5 py-4">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-sm font-medium text-[var(--text)] marker:hidden">
            <span>{item.q}</span>
            <ChevronDown
              className="h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>
          <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)]">{item.a}</p>
        </details>
      ))}
    </div>
  );
}
