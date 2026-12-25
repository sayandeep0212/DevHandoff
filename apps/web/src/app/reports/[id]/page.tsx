import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { COLLECTIONS, getDb } from "@/lib/firestore-admin";
import type { MismatchDoc, ReportDoc, ShareLinkDoc } from "@/lib/firestore-types";
import { hashToken } from "@/lib/crypto";
import { ReportViewer } from "@/components/report-viewer";

export const dynamic = "force-dynamic";

export default async function ReportPage(props: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ share?: string }>;
}) {
  const db = getDb();
  if (!db) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <div className="rounded-xl border border-[var(--warn)]/40 bg-[var(--warn-soft)] p-6">
          <h1 className="text-lg font-semibold text-[var(--warn)]">Firestore not configured</h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Configure Firebase server credentials and AUTH_SECRET to view hosted reports.
          </p>
        </div>
      </div>
    );
  }

  const { id } = await props.params;
  const { share } = await props.searchParams;

  const reportSnap = await db.collection(COLLECTIONS.reports).doc(id).get();
  if (!reportSnap.exists) {
    notFound();
  }
  const report = reportSnap.data() as ReportDoc;

  const user = await getCurrentUser();
  const membership = user?.memberships.find((m) => m.teamId === report.teamId);

  let canView = Boolean(membership);
  const canEdit = Boolean(
    membership && (membership.role === "ADMIN" || membership.role === "DESIGNER")
  );

  if (!canView && share) {
    const linkSnap = await db
      .collection(COLLECTIONS.shareLinks)
      .doc(hashToken(share))
      .get();
    if (linkSnap.exists) {
      const link = linkSnap.data() as ShareLinkDoc;
      canView =
        link.reportId === report.id &&
        !link.revokedAt &&
        new Date(link.expiresAt).getTime() > Date.now();
    }
  }

  if (!canView) {
    redirect("/login");
  }

  const mismatchesSnap = await db
    .collection(COLLECTIONS.mismatches)
    .where("reportId", "==", id)
    .get();
  const mismatches = mismatchesSnap.docs
    .map((d) => d.data() as MismatchDoc)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));

  let shareLinks: Array<{ id: string; expiresAt: string }> = [];
  if (canEdit) {
    const linksSnap = await db
      .collection(COLLECTIONS.shareLinks)
      .where("reportId", "==", id)
      .get();
    shareLinks = linksSnap.docs
      .map((d) => d.data() as ShareLinkDoc)
      .filter((l) => !l.revokedAt)
      .map((l) => ({ id: l.id, expiresAt: l.expiresAt }));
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
        initialMismatches={mismatches.map((m) => ({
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
        initialShareLinks={shareLinks}
      />
    </div>
  );
}
