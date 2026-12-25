import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { COLLECTIONS, getDb } from "@/lib/firestore-admin";
import type { ReportDoc, ShareLinkDoc } from "@/lib/firestore-types";
import { createShareLinkSchema } from "@/lib/api-schemas";
import { generateOpaqueToken, hashToken } from "@/lib/crypto";
import { jsonError } from "@/lib/http";

export async function POST(
  request: Request,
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
  const reportSnap = await db.collection(COLLECTIONS.reports).doc(id).get();
  if (!reportSnap.exists) {
    return jsonError("NOT_FOUND", "Report not found.", 404);
  }
  const report = reportSnap.data() as ReportDoc;

  const membership = user.memberships.find((m) => m.teamId === report.teamId);
  if (!membership || membership.role === "MEMBER") {
    return jsonError("FORBIDDEN", "Only designers or admins can create share links.", 403);
  }

  let body: unknown = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const parsed = createShareLinkSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("VALIDATION_ERROR", "expiresInDays must be between 1 and 90.", 400);
  }

  const rawToken = generateOpaqueToken("dhs");
  const tokenHash = hashToken(rawToken);
  const now = new Date().toISOString();
  const expiresAt = new Date(
    Date.now() + parsed.data.expiresInDays * 24 * 60 * 60 * 1000
  ).toISOString();

  const link: ShareLinkDoc = {
    id: crypto.randomUUID(),
    reportId: report.id,
    tokenHash,
    expiresAt,
    revokedAt: null,
    createdAt: now,
  };

  await db.collection(COLLECTIONS.shareLinks).doc(tokenHash).set(link);

  const appUrl = process.env.APP_URL ?? "http://localhost:3000";
  const shareUrl = `${appUrl}/reports/${report.id}?share=${encodeURIComponent(rawToken)}`;

  return NextResponse.json(
    { shareLink: { id: link.id, expiresAt: link.expiresAt, createdAt: link.createdAt }, shareUrl },
    { status: 201 }
  );
}

export async function DELETE(
  request: Request,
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
  const linkId = new URL(request.url).searchParams.get("linkId");
  if (!linkId) {
    return jsonError("VALIDATION_ERROR", "linkId query parameter is required.", 400);
  }

  const reportSnap = await db.collection(COLLECTIONS.reports).doc(id).get();
  if (!reportSnap.exists) {
    return jsonError("NOT_FOUND", "Report not found.", 404);
  }
  const report = reportSnap.data() as ReportDoc;

  const membership = user.memberships.find((m) => m.teamId === report.teamId);
  if (!membership || membership.role === "MEMBER") {
    return jsonError("FORBIDDEN", "Only designers or admins can revoke share links.", 403);
  }

  const snap = await db
    .collection(COLLECTIONS.shareLinks)
    .where("reportId", "==", id)
    .where("id", "==", linkId)
    .limit(1)
    .get();

  const target = snap.docs[0];
  if (target) {
    await target.ref.update({ revokedAt: new Date().toISOString() });
  }

  return NextResponse.json({ status: "revoked" }, { status: 200 });
}
