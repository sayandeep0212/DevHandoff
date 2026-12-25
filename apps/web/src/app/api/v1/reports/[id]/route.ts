import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { COLLECTIONS, getDb } from "@/lib/firestore-admin";
import type { MismatchDoc, ReportDoc, ShareLinkDoc } from "@/lib/firestore-types";
import { hashToken } from "@/lib/crypto";
import { jsonError } from "@/lib/http";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const db = getDb();
  if (!db) {
    return jsonError("DB_NOT_CONFIGURED", "Firestore server credentials are not configured.", 503);
  }

  const { id } = await context.params;
  const shareParam = new URL(request.url).searchParams.get("share")?.trim();

  const reportSnap = await db.collection(COLLECTIONS.reports).doc(id).get();
  if (!reportSnap.exists) {
    return jsonError("NOT_FOUND", "Report not found.", 404);
  }
  const report = reportSnap.data() as ReportDoc;

  const user = await getCurrentUser();
  const membership = user?.memberships.find((m) => m.teamId === report.teamId);

  let authorized = Boolean(membership);
  let mode: "member" | "share-link" = "member";
  let role = membership?.role ?? "VIEWER";

  if (!authorized && shareParam) {
    const linkSnap = await db
      .collection(COLLECTIONS.shareLinks)
      .doc(hashToken(shareParam))
      .get();
    if (linkSnap.exists) {
      const link = linkSnap.data() as ShareLinkDoc;
      if (
        link.reportId === report.id &&
        !link.revokedAt &&
        new Date(link.expiresAt).getTime() > Date.now()
      ) {
        authorized = true;
        mode = "share-link";
        role = "VIEWER";
      }
    }
    if (!authorized) {
      return jsonError("INVALID_SHARE_LINK", "Share link is invalid, expired, or revoked.", 403);
    }
  }

  if (!authorized) {
    return jsonError("UNAUTHORIZED", "Sign in or provide a valid share link.", 401);
  }

  const mismatchesSnap = await db
    .collection(COLLECTIONS.mismatches)
    .where("reportId", "==", id)
    .get();
  const mismatches = mismatchesSnap.docs
    .map((d) => d.data() as MismatchDoc)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));

  let shareLinks: Array<{ id: string; expiresAt: string; createdAt: string }> = [];
  if (mode === "member") {
    const linksSnap = await db
      .collection(COLLECTIONS.shareLinks)
      .where("reportId", "==", id)
      .get();
    shareLinks = linksSnap.docs
      .map((d) => d.data() as ShareLinkDoc)
      .filter((l) => !l.revokedAt)
      .map((l) => ({ id: l.id, expiresAt: l.expiresAt, createdAt: l.createdAt }))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  return NextResponse.json(
    {
      report: { ...report, mismatches, ...(mode === "member" ? { shareLinks } : {}) },
      access: { mode, role },
    },
    { status: 200 }
  );
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return jsonError("UNAUTHORIZED", "Authentication required.", 401);
  }
  const db = getDb();
  if (!db) {
    return jsonError("DB_NOT_CONFIGURED", "Firestore server credentials are not configured.", 503);
  }

  const { id } = await context.params;
  const reportRef = db.collection(COLLECTIONS.reports).doc(id);
  const reportSnap = await reportRef.get();
  if (!reportSnap.exists) {
    return jsonError("NOT_FOUND", "Report not found.", 404);
  }
  const report = reportSnap.data() as ReportDoc;

  const membership = user.memberships.find((m) => m.teamId === report.teamId);
  if (!membership || membership.role !== "ADMIN") {
    return jsonError("FORBIDDEN", "Only team admins can delete reports.", 403);
  }

  const [mismatchesSnap, linksSnap] = await Promise.all([
    db.collection(COLLECTIONS.mismatches).where("reportId", "==", id).get(),
    db.collection(COLLECTIONS.shareLinks).where("reportId", "==", id).get(),
  ]);

  const batch = db.batch();
  mismatchesSnap.docs.forEach((d) => batch.delete(d.ref));
  linksSnap.docs.forEach((d) => batch.delete(d.ref));
  batch.delete(reportRef);
  await batch.commit();

  return NextResponse.json({ status: "deleted" }, { status: 200 });
}
