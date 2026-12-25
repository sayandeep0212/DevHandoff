import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { COLLECTIONS, getDb } from "@/lib/firestore-admin";
import type { ApiTokenDoc, ProjectDoc } from "@/lib/firestore-types";
import { createTokenSchema } from "@/lib/api-schemas";
import { generateOpaqueToken, hashToken } from "@/lib/crypto";
import { jsonError } from "@/lib/http";

export async function GET(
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
  const projectSnap = await db.collection(COLLECTIONS.projects).doc(id).get();
  if (!projectSnap.exists) {
    return jsonError("NOT_FOUND", "Project not found.", 404);
  }
  const project = projectSnap.data() as ProjectDoc;

  const membership = user.memberships.find((m) => m.teamId === project.teamId);
  if (!membership) {
    return jsonError("FORBIDDEN", "Access denied.", 403);
  }

  const snap = await db
    .collection(COLLECTIONS.apiTokens)
    .where("projectId", "==", id)
    .get();

  const tokens = snap.docs
    .map((d) => {
      const t = d.data() as ApiTokenDoc;
      return {
        id: t.id,
        name: t.name,
        lastUsedAt: t.lastUsedAt,
        revokedAt: t.revokedAt,
        createdAt: t.createdAt,
      };
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return NextResponse.json({ tokens }, { status: 200 });
}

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
  const projectSnap = await db.collection(COLLECTIONS.projects).doc(id).get();
  if (!projectSnap.exists) {
    return jsonError("NOT_FOUND", "Project not found.", 404);
  }
  const project = projectSnap.data() as ProjectDoc;

  const membership = user.memberships.find((m) => m.teamId === project.teamId);
  if (!membership || membership.role !== "ADMIN") {
    return jsonError("FORBIDDEN", "Only team admins can create upload tokens.", 403);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("INVALID_JSON", "Request body must be valid JSON.", 400);
  }

  const parsed = createTokenSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message ?? "Invalid token name.",
      400
    );
  }

  const rawToken = generateOpaqueToken("dhp");
  const tokenHash = hashToken(rawToken);
  const now = new Date().toISOString();
  const record: ApiTokenDoc = {
    id: crypto.randomUUID(),
    projectId: id,
    name: parsed.data.name,
    tokenHash,
    lastUsedAt: null,
    revokedAt: null,
    createdAt: now,
  };

  // Document ID is tokenHash for O(1) lookup; raw token is returned only once.
  await db.collection(COLLECTIONS.apiTokens).doc(tokenHash).set(record);

  return NextResponse.json(
    { token: { id: record.id, name: record.name, createdAt: record.createdAt }, secret: rawToken },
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
  const tokenId = new URL(request.url).searchParams.get("tokenId");
  if (!tokenId) {
    return jsonError("VALIDATION_ERROR", "tokenId query parameter is required.", 400);
  }

  const projectSnap = await db.collection(COLLECTIONS.projects).doc(id).get();
  if (!projectSnap.exists) {
    return jsonError("NOT_FOUND", "Project not found.", 404);
  }
  const project = projectSnap.data() as ProjectDoc;

  const membership = user.memberships.find((m) => m.teamId === project.teamId);
  if (!membership || membership.role !== "ADMIN") {
    return jsonError("FORBIDDEN", "Only team admins can revoke upload tokens.", 403);
  }

  const snap = await db
    .collection(COLLECTIONS.apiTokens)
    .where("projectId", "==", id)
    .where("id", "==", tokenId)
    .limit(1)
    .get();

  const target = snap.docs[0];
  if (target) {
    await target.ref.update({ revokedAt: new Date().toISOString() });
  }

  return NextResponse.json({ status: "revoked" }, { status: 200 });
}
