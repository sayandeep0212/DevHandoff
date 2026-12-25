import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { COLLECTIONS, getDb } from "@/lib/firestore-admin";
import type { ProjectDoc } from "@/lib/firestore-types";
import { createProjectSchema, slugify } from "@/lib/api-schemas";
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
    return NextResponse.json({ projects: [] }, { status: 200 });
  }

  const snap = await db
    .collection(COLLECTIONS.projects)
    .where("teamId", "in", teamIds)
    .get();

  const projects = await Promise.all(
    snap.docs.map(async (doc) => {
      const p = doc.data() as ProjectDoc;
      const [reportsCount, tokensCount] = await Promise.all([
        db.collection(COLLECTIONS.reports).where("projectId", "==", p.id).count().get(),
        db.collection(COLLECTIONS.apiTokens).where("projectId", "==", p.id).count().get(),
      ]);
      return {
        ...p,
        _count: {
          reports: reportsCount.data().count,
          apiTokens: tokensCount.data().count,
        },
      };
    })
  );

  projects.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return NextResponse.json({ projects }, { status: 200 });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return jsonError("UNAUTHORIZED", "Authentication required.", 401);
  }
  const db = getDb();
  if (!db) {
    return jsonError("DB_NOT_CONFIGURED", "Firestore server credentials are not configured.", 503);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("INVALID_JSON", "Request body must be valid JSON.", 400);
  }

  const parsed = createProjectSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message ?? "Invalid project payload.",
      400
    );
  }

  const membership = parsed.data.teamId
    ? user.memberships.find((m) => m.teamId === parsed.data.teamId)
    : user.memberships[0];

  if (!membership || membership.role === "MEMBER") {
    return jsonError(
      "FORBIDDEN",
      "Only team admins or designers can create projects.",
      403
    );
  }

  const slug = slugify(parsed.data.name);
  const existing = await db
    .collection(COLLECTIONS.projects)
    .where("teamId", "==", membership.teamId)
    .where("slug", "==", slug)
    .limit(1)
    .get();

  if (!existing.empty) {
    return jsonError(
      "DUPLICATE_PROJECT",
      "A project with this slug already exists in the team.",
      409
    );
  }

  const project: ProjectDoc = {
    id: crypto.randomUUID(),
    teamId: membership.teamId,
    name: parsed.data.name,
    slug,
    createdAt: new Date().toISOString(),
  };

  await db.collection(COLLECTIONS.projects).doc(project.id).set(project);
  return NextResponse.json({ project }, { status: 201 });
}
