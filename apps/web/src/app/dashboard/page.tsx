import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getPrisma } from "@/lib/db";
import { DashboardClient } from "@/components/dashboard-client";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const prisma = getPrisma();
  if (!prisma) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <div className="rounded-xl border border-[var(--warn)]/40 bg-[var(--warn-soft)] p-6 space-y-2">
          <h1 className="text-lg font-semibold text-[var(--warn)]">Database not configured</h1>
          <p className="text-sm text-[var(--text-muted)]">
            Set <code className="font-mono text-xs text-[var(--text)]">DATABASE_URL</code> and{" "}
            <code className="font-mono text-xs text-[var(--text)]">AUTH_SECRET</code> in{" "}
            <code className="font-mono text-xs text-[var(--text)]">apps/web/.env.local</code> to enable Phase 2 sign-in, projects, and hosted reports.
          </p>
        </div>
      </div>
    );
  }

  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const teamIds = user.memberships.map((m) => m.teamId);
  const [projects, reports] = await Promise.all([
    prisma.project.findMany({
      where: { teamId: { in: teamIds } },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        slug: true,
        _count: { select: { reports: true, apiTokens: true } },
      },
    }),
    prisma.report.findMany({
      where: { project: { teamId: { in: teamIds } } },
      orderBy: { createdAt: "desc" },
      take: 30,
      select: {
        id: true,
        frame: true,
        score: true,
        coverage: true,
        viewport: true,
        theme: true,
        createdAt: true,
        project: { select: { name: true } },
        _count: { select: { mismatches: true } },
      },
    }),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <DashboardClient
        userEmail={user.email}
        initialProjects={projects}
        initialReports={reports.map((r) => ({
          ...r,
          createdAt: r.createdAt.toISOString(),
        }))}
      />
    </div>
  );
}
