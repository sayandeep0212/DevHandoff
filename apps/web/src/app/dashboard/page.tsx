import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { COLLECTIONS, getDb } from "@/lib/firestore-admin";
import type { ProjectDoc, ReportDoc } from "@/lib/firestore-types";
import { DashboardClient } from "@/components/dashboard-client";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const db = getDb();
  if (!db) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <div className="rounded-xl border border-[var(--warn)]/40 bg-[var(--warn-soft)] p-6 space-y-2">
          <h1 className="text-lg font-semibold text-[var(--warn)]">Firestore not configured</h1>
          <p className="text-sm text-[var(--text-muted)]">
            Set <code className="font-mono text-xs text-[var(--text)]">FIREBASE_SERVICE_ACCOUNT_KEY</code> (or{" "}
            <code className="font-mono text-xs text-[var(--text)]">FIREBASE_PROJECT_ID</code>,{" "}
            <code className="font-mono text-xs text-[var(--text)]">FIREBASE_CLIENT_EMAIL</code>,{" "}
            <code className="font-mono text-xs text-[var(--text)]">FIREBASE_PRIVATE_KEY</code>) and{" "}
            <code className="font-mono text-xs text-[var(--text)]">AUTH_SECRET</code> in your environment to enable sign-in, projects, and hosted reports.
          </p>
        </div>
      </div>
    );
  }

  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const teamIds = user.memberships.map((m) => m.teamId).slice(0, 30);
  if (teamIds.length === 0) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <DashboardClient userEmail={user.email} initialProjects={[]} initialReports={[]} />
      </div>
    );
  }

  const [projectsSnap, reportsSnap] = await Promise.all([
    db.collection(COLLECTIONS.projects).where("teamId", "in", teamIds).get(),
    db.collection(COLLECTIONS.reports).where("teamId", "in", teamIds).get(),
  ]);

  const projectById = new Map<string, ProjectDoc>();
  const projects = await Promise.all(
    projectsSnap.docs.map(async (doc) => {
      const p = doc.data() as ProjectDoc;
      projectById.set(p.id, p);
      const [reportsCount, tokensCount] = await Promise.all([
        db.collection(COLLECTIONS.reports).where("projectId", "==", p.id).count().get(),
        db.collection(COLLECTIONS.apiTokens).where("projectId", "==", p.id).count().get(),
      ]);
      return {
        id: p.id,
        name: p.name,
        slug: p.slug,
        _count: {
          reports: reportsCount.data().count,
          apiTokens: tokensCount.data().count,
        },
        createdAt: p.createdAt,
      };
    })
  );
  projects.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const reports = reportsSnap.docs
    .map((d) => {
      const r = d.data() as ReportDoc;
      return {
        id: r.id,
        frame: r.frame,
        score: r.score,
        coverage: r.coverage,
        viewport: r.viewport,
        theme: r.theme,
        createdAt: r.createdAt,
        project: { name: projectById.get(r.projectId)?.name ?? "Project" },
        _count: { mismatches: r.mismatchCount },
      };
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 30);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <DashboardClient
        userEmail={user.email}
        initialProjects={projects}
        initialReports={reports}
      />
    </div>
  );
}
