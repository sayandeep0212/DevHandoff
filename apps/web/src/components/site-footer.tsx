import Link from "next/link";

const FOOTER_LINKS = [
  { href: "/demo", label: "Demo" },
  { href: "/pricing", label: "Pricing" },
  { href: "/sponsors", label: "Sponsors" },
  { href: "/docs", label: "Docs" },
  { href: "/privacy", label: "Privacy" },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--surface)]">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text)]">
            <span
              aria-hidden="true"
              className="inline-flex h-6 w-6 items-center justify-center rounded border border-[var(--accent)] bg-[var(--accent-soft)] font-mono text-[10px] font-bold text-[var(--accent-text)]"
            >
              DH
            </span>
            <span>DevHandoff</span>
          </div>
          <p className="max-w-md text-xs text-[var(--text-muted)]">
            Working name. Open-source core, Figma plugin, extension, and CLI are in planning. No live customer data is shown on this site.
          </p>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-5 gap-y-2">
          {FOOTER_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm text-[var(--text-muted)] transition-colors hover:text-[var(--text)]"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
