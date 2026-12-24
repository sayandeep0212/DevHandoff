"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Copy, KeyRound, LogOut, Plus } from "lucide-react";

interface ProjectSummary {
  id: string;
  name: string;
  slug: string;
  _count: { reports: number; apiTokens: number };
}

interface ReportSummary {
  id: string;
  frame: string;
  score: number | null;
  coverage: number;
  viewport: string;
  theme: string;
  createdAt: string;
  project: { name: string };
  _count: { mismatches: number };
}

export function DashboardClient({
  userEmail,
  initialProjects,
  initialReports,
}: {
  userEmail: string;
  initialProjects: ProjectSummary[];
  initialReports: ReportSummary[];
}) {
  const router = useRouter();
  const [projects, setProjects] = useState(initialProjects);
  const [projectName, setProjectName] = useState("");
  const [newToken, setNewToken] = useState<{ projectId: string; secret: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  async function createProject(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/v1/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: projectName }),
    });
    const data = (await res.json().catch(() => null)) as
      | { project?: { id: string; name: string; slug: string }; error?: { message?: string } }
      | null;
    if (!res.ok || !data?.project) {
      setError(data?.error?.message ?? "Could not create project.");
      return;
    }
    setProjects((prev) => [
      { ...data.project!, _count: { reports: 0, apiTokens: 0 } },
      ...prev,
    ]);
    setProjectName("");
  }

  async function createUploadToken(projectId: string) {
    setError("");
    const res = await fetch(`/api/v1/projects/${projectId}/tokens`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "CI upload token" }),
    });
    const data = (await res.json().catch(() => null)) as
      | { secret?: string; error?: { message?: string } }
      | null;
    if (!res.ok || !data?.secret) {
      setError(data?.error?.message ?? "Could not create token.");
      return;
    }
    setNewToken({ projectId, secret: data.secret });
  }

  async function signOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  async function copySecret(secret: string) {
    try {
      await navigator.clipboard.writeText(secret);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--text)] sm:text-3xl">
            Workspace dashboard
          </h1>
          <p className="mt-1 font-mono text-xs text-[var(--text-muted)]">
            Signed in as {userEmail}
          </p>
        </div>
        <button
          type="button"
          onClick={signOut}
          className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--bg)] px-3 text-xs font-medium text-[var(--text)] hover:bg-[var(--surface)]"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          Sign out
        </button>
      </div>

      {error ? (
        <div role="alert" className="rounded-md border border-[var(--fail)]/30 bg-[var(--fail-soft)] px-4 py-2.5 text-sm text-[var(--fail)]">
          {error}
        </div>
      ) : null}

      {newToken ? (
        <div className="rounded-xl border border-[var(--accent)] bg-[var(--accent-soft)]/40 p-4 space-y-2">
          <p className="text-xs font-semibold text-[var(--text)]">
            New project upload token (shown once — copy and store as DEVHANDOFF_TOKEN):
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <code className="break-all rounded border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 font-mono text-xs text-[var(--text)]">
              {newToken.secret}
            </code>
            <button
              type="button"
              onClick={() => void copySecret(newToken.secret)}
              className="inline-flex h-8 items-center gap-1 rounded border border-[var(--border-strong)] bg-[var(--bg)] px-2.5 font-mono text-xs text-[var(--text)]"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-[var(--pass)]" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
        </div>
      ) : null}

      {/* Projects */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-lg font-semibold text-[var(--text)]">Projects</h2>
          <form onSubmit={createProject} className="flex items-center gap-2">
            <label htmlFor="new-project-name" className="sr-only">
              New project name
            </label>
            <input
              id="new-project-name"
              type="text"
              required
              minLength={2}
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="New project name"
              className="h-9 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)]"
            />
            <button
              type="submit"
              className="inline-flex h-9 items-center gap-1 rounded-md bg-[var(--accent)] px-3 text-xs font-medium text-[var(--accent-fg)] hover:bg-[var(--accent-hover)]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Create
            </button>
          </form>
        </div>

        {projects.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--surface)] p-8 text-center text-sm text-[var(--text-muted)]">
            No projects yet. Create one to issue an upload API token.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((p) => (
              <div key={p.id} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 space-y-3">
                <div>
                  <h3 className="text-base font-semibold text-[var(--text)]">{p.name}</h3>
                  <p className="font-mono text-xs text-[var(--text-muted)]">
                    {p._count.reports} reports · {p._count.apiTokens} tokens
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void createUploadToken(p.id)}
                  className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--bg)] px-2.5 text-xs font-medium text-[var(--text)] hover:border-[var(--accent)]"
                >
                  <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                  Create upload token
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Reports */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-[var(--text)]">Recent reports</h2>
        {initialReports.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--surface)] p-8 text-center text-sm text-[var(--text-muted)]">
            No uploaded reports yet. Upload via <code className="font-mono text-xs">POST /api/v1/reports</code> with a project bearer token.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--bg)]">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="border-b border-[var(--border)] bg-[var(--surface)] font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                <tr>
                  <th className="px-4 py-3">Frame</th>
                  <th className="px-4 py-3">Project</th>
                  <th className="px-4 py-3">Score</th>
                  <th className="px-4 py-3">Coverage</th>
                  <th className="px-4 py-3">Mismatches</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)] font-mono text-xs">
                {initialReports.map((r) => (
                  <tr key={r.id}>
                    <td className="px-4 py-3">
                      <Link href={`/reports/${r.id}`} className="font-medium text-[var(--accent-text)] hover:underline">
                        {r.frame}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-[var(--text-muted)]">{r.project.name}</td>
                    <td className="px-4 py-3 text-[var(--text)]">
                      {r.coverage < 70 || r.score === null ? "incomplete" : `${r.score}/100`}
                    </td>
                    <td className="px-4 py-3 text-[var(--text-muted)]">{r.coverage}%</td>
                    <td className="px-4 py-3 text-[var(--text-muted)]">{r._count.mismatches}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
