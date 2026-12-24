"use client";

import { useState } from "react";
import { Check, Copy, Link2, Trash2 } from "lucide-react";

interface MismatchRow {
  id: string;
  node: string;
  property: string;
  expected: string;
  actual: string;
  token: string | null;
  severity: "MUST_FIX" | "WARNING";
  status: "OPEN" | "APPROVED" | "MUST_FIX";
  reason: string | null;
}

interface ShareLinkRow {
  id: string;
  expiresAt: string;
}

export function ReportViewer({
  reportId,
  frame,
  score,
  coverage,
  viewport,
  theme,
  canEdit,
  initialMismatches,
  initialShareLinks,
}: {
  reportId: string;
  frame: string;
  score: number | null;
  coverage: number;
  viewport: string;
  theme: string;
  canEdit: boolean;
  initialMismatches: MismatchRow[];
  initialShareLinks: ShareLinkRow[];
}) {
  const [mismatches, setMismatches] = useState(initialMismatches);
  const [shareLinks, setShareLinks] = useState(initialShareLinks);
  const [createdShareUrl, setCreatedShareUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  async function updateMismatch(id: string, status: "APPROVED" | "MUST_FIX" | "OPEN") {
    setError("");
    const res = await fetch(`/api/v1/mismatches/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = (await res.json().catch(() => null)) as
      | { error?: { message?: string } }
      | null;
    if (!res.ok) {
      setError(data?.error?.message ?? "Could not update mismatch status.");
      return;
    }
    setMismatches((prev) =>
      prev.map((m) => (m.id === id ? { ...m, status } : m))
    );
  }

  async function createShareLink() {
    setError("");
    const res = await fetch(`/api/v1/reports/${reportId}/share-links`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ expiresInDays: 7 }),
    });
    const data = (await res.json().catch(() => null)) as
      | { shareLink?: ShareLinkRow; shareUrl?: string; error?: { message?: string } }
      | null;
    if (!res.ok || !data?.shareLink || !data.shareUrl) {
      setError(data?.error?.message ?? "Could not create share link.");
      return;
    }
    setShareLinks((prev) => [data.shareLink!, ...prev]);
    setCreatedShareUrl(data.shareUrl);
  }

  async function revokeShareLink(linkId: string) {
    setError("");
    const res = await fetch(
      `/api/v1/reports/${reportId}/share-links?linkId=${encodeURIComponent(linkId)}`,
      { method: "DELETE" }
    );
    if (!res.ok) {
      setError("Could not revoke share link.");
      return;
    }
    setShareLinks((prev) => prev.filter((l) => l.id !== linkId));
  }

  async function copyUrl() {
    try {
      await navigator.clipboard.writeText(createdShareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--text)] sm:text-3xl">
            {frame}
          </h1>
          <p className="mt-1 font-mono text-xs text-[var(--text-muted)]">
            {viewport} · {theme} theme · Coverage {coverage}%
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          <span className="rounded bg-[var(--accent-soft)] px-2.5 py-1 font-semibold text-[var(--accent-text)]">
            Score {coverage < 70 || score === null ? "incomplete" : `${score}/100`}
          </span>
          {!canEdit ? (
            <span className="rounded border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[var(--text-muted)]">
              View-only
            </span>
          ) : null}
        </div>
      </div>

      {error ? (
        <div role="alert" className="rounded-md border border-[var(--fail)]/30 bg-[var(--fail-soft)] px-4 py-2.5 text-sm text-[var(--fail)]">
          {error}
        </div>
      ) : null}

      {canEdit ? (
        <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-[var(--text)]">Share links (view-only, expiring)</h2>
            <button
              type="button"
              onClick={() => void createShareLink()}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-xs font-medium text-[var(--text)] hover:border-[var(--accent)]"
            >
              <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
              Create 7-day link
            </button>
          </div>

          {createdShareUrl ? (
            <div className="flex flex-wrap items-center gap-2 rounded-md border border-[var(--accent)] bg-[var(--bg)] p-2.5">
              <code className="break-all font-mono text-xs text-[var(--text)]">{createdShareUrl}</code>
              <button
                type="button"
                onClick={() => void copyUrl()}
                className="inline-flex h-7 items-center gap-1 rounded border border-[var(--border)] px-2 font-mono text-[11px]"
              >
                {copied ? <Check className="h-3 w-3 text-[var(--pass)]" /> : <Copy className="h-3 w-3" />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
          ) : null}

          {shareLinks.length > 0 ? (
            <ul className="space-y-1.5 font-mono text-xs">
              {shareLinks.map((link) => (
                <li key={link.id} className="flex items-center justify-between rounded border border-[var(--border)] bg-[var(--bg)] px-3 py-2">
                  <span className="text-[var(--text-muted)]">
                    Expires {new Date(link.expiresAt).toLocaleDateString()}
                  </span>
                  <button
                    type="button"
                    onClick={() => void revokeShareLink(link.id)}
                    className="inline-flex items-center gap-1 text-[var(--fail)] hover:underline"
                  >
                    <Trash2 className="h-3 w-3" aria-hidden="true" />
                    Revoke
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </section>
      ) : null}

      <div className="overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--bg)]">
        <table className="w-full min-w-[680px] text-left text-sm">
          <thead className="border-b border-[var(--border)] bg-[var(--surface)] font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            <tr>
              <th className="px-4 py-3">Node</th>
              <th className="px-4 py-3">Property</th>
              <th className="px-4 py-3">Expected</th>
              <th className="px-4 py-3">Actual</th>
              <th className="px-4 py-3">Status</th>
              {canEdit ? <th className="px-4 py-3">Decision</th> : null}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)] font-mono text-xs">
            {mismatches.length === 0 ? (
              <tr>
                <td colSpan={canEdit ? 6 : 5} className="px-4 py-8 text-center text-[var(--text-muted)]">
                  No mismatches reported for this frame.
                </td>
              </tr>
            ) : (
              mismatches.map((m) => (
                <tr key={m.id}>
                  <td className="px-4 py-3 font-medium text-[var(--text)]">{m.node}</td>
                  <td className="px-4 py-3 text-[var(--text-muted)]">{m.property}</td>
                  <td className="px-4 py-3 text-[var(--pass)]">{m.expected}</td>
                  <td className="px-4 py-3 text-[var(--fail)]">{m.actual}</td>
                  <td className="px-4 py-3">{m.status}</td>
                  {canEdit ? (
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => void updateMismatch(m.id, "APPROVED")}
                          className="rounded border border-[var(--pass)]/40 bg-[var(--pass-soft)] px-2 py-1 text-[11px] text-[var(--pass)]"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => void updateMismatch(m.id, "MUST_FIX")}
                          className="rounded border border-[var(--fail)]/40 bg-[var(--fail-soft)] px-2 py-1 text-[11px] text-[var(--fail)]"
                        >
                          Must fix
                        </button>
                      </div>
                    </td>
                  ) : null}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
