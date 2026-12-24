import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getPrisma } from "@/lib/db";
import { uploadReportSchema } from "@/lib/api-schemas";
import { hashToken } from "@/lib/crypto";
import { jsonError } from "@/lib/http";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return jsonError("UNAUTHORIZED", "Authentication required.", 401);
  }
  const prisma = getPrisma();
  if (!prisma) {
    return jsonError("DB_NOT_CONFIGURED", "Database is not configured.", 503);
  }

  const teamIds = user.memberships.map((m) => m.teamId);
  const reports = await prisma.report.findMany({
    where: { project: { teamId: { in: teamIds } } },
    orderBy: { createdAt: "desc" },
    take: 50,
    select: {
      id: true,
      frame: true,
      score: true,
      coverage: true,
      commit: true,
      viewport: true,
      theme: true,
      createdAt: true,
      project: { select: { id: true, name: true, slug: true } },
      _count: { select: { mismatches: true } },
    },
  });

  return NextResponse.json({ reports }, { status: 200 });
}

export async function POST(request: Request) {
  const prisma = getPrisma();
  if (!prisma) {
    return jsonError("DB_NOT_CONFIGURED", "Database is not configured.", 503);
  }

  const authHeader = request.headers.get("authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return jsonError("UNAUTHORIZED", "Project bearer token is required.", 401);
  }
  const rawToken = authHeader.slice("Bearer ".length).trim();
  if (!rawToken) {
    return jsonError("UNAUTHORIZED", "Project bearer token is empty.", 401);
  }

  const apiToken = await prisma.apiToken.findUnique({
    where: { tokenHash: hashToken(rawToken) },
    select: { id: true, projectId: true, revokedAt: true },
  });

  if (!apiToken || apiToken.revokedAt) {
    return jsonError("UNAUTHORIZED", "Invalid or revoked project token.", 401);
  }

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

  const normalizedScore =
    parsed.data.coverage < 70 ? null : (parsed.data.score ?? null);

  const report = await prisma.$transaction(async (tx) => {
    await tx.apiToken.update({
      where: { id: apiToken.id },
      data: { lastUsedAt: new Date() },
    });

    return tx.report.create({
      data: {
        projectId: apiToken.projectId,
        frame: parsed.data.frame,
        viewport: parsed.data.viewport,
        theme: parsed.data.theme,
        commit: parsed.data.commit ?? null,
        snapshotPath: parsed.data.snapshotPath ?? null,
        score: normalizedScore,
        coverage: parsed.data.coverage,
        mismatches: {
          create: parsed.data.mismatches.map((m) => ({
            node: m.node,
            property: m.property,
            expected: m.expected,
            actual: m.actual,
            token: m.token ?? null,
            severity: m.severity,
          })),
        },
      },
      select: {
        id: true,
        frame: true,
        score: true,
        coverage: true,
        createdAt: true,
        _count: { select: { mismatches: true } },
      },
    });
  });

  return NextResponse.json({ report }, { status: 201 });
}
