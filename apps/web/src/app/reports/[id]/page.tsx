import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getPrisma } from "@/lib/db";
import { hashToken } from "@/lib/crypto";
import { ReportViewer } from "@/components/report-viewer";

export const dynamic = "force-dynamic";

export default async function ReportPage(props: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ share?: string }>;
}) {
  const prisma = getPrisma();
  if (!prisma) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <div className="rounded-xl border border-[var(--warn)]/40 bg-[var(--warn-soft)] p-6">
          <h1 className="text-lg font-semibold text-[var(--warn)]">Database not configured</h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Configure DATABASE_URL and AUTH_SECRET to view hosted reports.
          </p>
        </div>
      </div>
    );
  }

  const { id } = await props.params;
  const { share } = await props.searchParams;

  const report = await prisma.report.findUnique({
    where: { id },
    include: {
      project: { select: { teamId: true } },
      mismatches: { orderBy: { createdAt: "asc" } },
      shareLinks: {
        where: { revokedAt: null },
        orderBy: { createdAt: "desc" },
        select: { id: true, expiresAt: true },
      },
    },
  });

  if (!report) {
    notFound();
  }

  const user = await getCurrentUser();
  const membership = user?.memberships.find((m) => m.teamId === report.project.teamId);

  let canView = Boolean(membership);
  const canEdit = Boolean(
    membership && (membership.role === "ADMIN" || membership.role === "DESIGNER")
  );

  if (!canView && share) {
    const shareLink = await prisma.shareLink.findUnique({
      where: { tokenHash: hashToken(share) },
      select: { reportId: true, expiresAt: true, revokedAt: true },
    });
    canView = Boolean(
      shareLink &&
        shareLink.reportId === report.id &&
        !shareLink.revokedAt &&
        shareLink.expiresAt.getTime() > Date.now()
    );
  }

  if (!canView) {
    redirect("/login");
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <ReportViewer
        reportId={report.id}
        frame={report.frame}
        score={report.score}
        coverage={report.coverage}
        viewport={report.viewport}
        theme={report.theme}
        canEdit={canEdit}
        initialMismatches={report.mismatches.map((m) => ({
          id: m.id,
          node: m.node,
          property: m.property,
          expected: m.expected,
          actual: m.actual,
          token: m.token,
          severity: m.severity,
          status: m.status,
          reason: m.reason,
        }))}
        initialShareLinks={
          canEdit
            ? report.shareLinks.map((l) => ({
                id: l.id,
                expiresAt: l.expiresAt.toISOString(),
              }))
            : []
        }
      />
    </div>
  );
}
