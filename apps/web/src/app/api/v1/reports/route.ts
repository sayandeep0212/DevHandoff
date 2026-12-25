import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { COLLECTIONS, getDb } from "@/lib/firestore-admin";
import type { ApiTokenDoc, MismatchDoc, ProjectDoc, ReportDoc } from "@/lib/firestore-types";
import { uploadReportSchema } from "@/lib/api-schemas";
import { hashToken } from "@/lib/crypto";
import { jsonError } from "@/lib/http";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return jsonError("UNAUTHORIZED", "Authentication required.", 401);
  }
  const db = getDb();
  if (!db) {
    return jsonError("DB_NOT_CONFIGURED", "Firestore server credentials are not configured.", 503);
  }

  const teamIds = user.memberships.map((m) => m.teamId).slice(0, 30);
  if (teamIds.length === 0) {
    return NextResponse.json({ reports: [] }, { status: 200 });
  }

  const snap = await db
    .collection(COLLECTIONS.reports)
    .where("teamId", "in", teamIds)
    .get();

  const reports = snap.docs
    .map((d) => {
      const r = d.data() as ReportDoc;
      return {
        id: r.id,
        frame: r.frame,
        score: r.score,
        coverage: r.coverage,
        commit: r.commit,
        viewport: r.viewport,
        theme: r.theme,
        createdAt: r.createdAt,
        projectId: r.projectId,
        _count: { mismatches: r.mismatchCount },
      };
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 50);

  return NextResponse.json({ reports }, { status: 200 });
}

export async function POST(request: Request) {
  const db = getDb();
  if (!db) {
    return jsonError("DB_NOT_CONFIGURED", "Firestore server credentials are not configured.", 503);
  }

  const authHeader = request.headers.get("authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return jsonError("UNAUTHORIZED", "Project bearer token is required.", 401);
  }
  const rawToken = authHeader.slice("Bearer ".length).trim();
  if (!rawToken) {
    return jsonError("UNAUTHORIZED", "Project bearer token is empty.", 401);
  }

  const tokenRef = db.collection(COLLECTIONS.apiTokens).doc(hashToken(rawToken));
  const tokenSnap = await tokenRef.get();
  if (!tokenSnap.exists) {
    return jsonError("UNAUTHORIZED", "Invalid or revoked project token.", 401);
  }
  const apiToken = tokenSnap.data() as ApiTokenDoc;
  if (apiToken.revokedAt) {
    return jsonError("UNAUTHORIZED", "Invalid or revoked project token.", 401);
  }

  const projectSnap = await db.collection(COLLECTIONS.projects).doc(apiToken.projectId).get();
  if (!projectSnap.exists) {
    return jsonError("NOT_FOUND", "Project for token no longer exists.", 404);
  }
  const project = projectSnap.data() as ProjectDoc;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("INVALID_JSON", "Request body must be valid JSON.", 400);
  }

  const parsed = uploadReportSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message ?? "Invalid report payload.",
      400
    );
  }

  const now = new Date().toISOString();
  const reportId = crypto.randomUUID();
  const normalizedScore =
    parsed.data.coverage < 70 ? null : (parsed.data.score ?? null);

  const reportDoc: ReportDoc = {
    id: reportId,
    projectId: project.id,
    teamId: project.teamId,
    frame: parsed.data.frame,
    viewport: parsed.data.viewport,
    theme: parsed.data.theme,
    commit: parsed.data.commit ?? null,
    snapshotPath: parsed.data.snapshotPath ?? null,
    score: normalizedScore,
    coverage: parsed.data.coverage,
    mismatchCount: parsed.data.mismatches.length,
    createdAt: now,
  };

  const batch = db.batch();
  batch.update(tokenRef, { lastUsedAt: now });
  batch.set(db.collection(COLLECTIONS.reports).doc(reportId), reportDoc);

  for (const m of parsed.data.mismatches) {
    const mismatchId = crypto.randomUUID();
    const mismatchDoc: MismatchDoc = {
      id: mismatchId,
      reportId,
      teamId: project.teamId,
      node: m.node,
      property: m.property,
      expected: m.expected,
      actual: m.actual,
      token: m.token ?? null,
      severity: m.severity,
      status: "OPEN",
      reason: null,
      decidedById: null,
      decidedAt: null,
      createdAt: now,
    };
    batch.set(db.collection(COLLECTIONS.mismatches).doc(mismatchId), mismatchDoc);
  }

  await batch.commit();

  return NextResponse.json(
    {
      report: {
        id: reportDoc.id,
        frame: reportDoc.frame,
        score: reportDoc.score,
        coverage: reportDoc.coverage,
        createdAt: reportDoc.createdAt,
        _count: { mismatches: reportDoc.mismatchCount },
      },
    },
    { status: 201 }
  );
}
