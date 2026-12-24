import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getPrisma } from "@/lib/db";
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
  const prisma = getPrisma();
  if (!prisma) {
    return jsonError("DB_NOT_CONFIGURED", "Database is not configured.", 503);
  }

  const { id } = await context.params;
  const report = await prisma.report.findUnique({
    where: { id },
    select: { id: true, project: { select: { teamId: true } } },
  });
  if (!report) {
    return jsonError("NOT_FOUND", "Report not found.", 404);
  }

  const membership = user.memberships.find((m) => m.teamId === report.project.teamId);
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
  const expiresAt = new Date(
    Date.now() + parsed.data.expiresInDays * 24 * 60 * 60 * 1000
  );

  const link = await prisma.shareLink.create({
    data: {
      reportId: report.id,
      tokenHash: hashToken(rawToken),
      expiresAt,
    },
    select: { id: true, expiresAt: true, createdAt: true },
  });

  const appUrl = process.env.APP_URL ?? "http://localhost:3000";
  const shareUrl = `${appUrl}/reports/${report.id}?share=${encodeURIComponent(rawToken)}`;

  return NextResponse.json({ shareLink: link, shareUrl }, { status: 201 });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return jsonError("UNAUTHORIZED", "Authentication required.", 401);
  }
  const prisma = getPrisma();
  if (!prisma) {
    return jsonError("DB_NOT_CONFIGURED", "Database is not configured.", 503);
  }

  const { id } = await context.params;
  const linkId = new URL(request.url).searchParams.get("linkId");
  if (!linkId) {
    return jsonError("VALIDATION_ERROR", "linkId query parameter is required.", 400);
  }

  const report = await prisma.report.findUnique({
    where: { id },
    select: { id: true, project: { select: { teamId: true } } },
  });
  if (!report) {
    return jsonError("NOT_FOUND", "Report not found.", 404);
  }

  const membership = user.memberships.find((m) => m.teamId === report.project.teamId);
  if (!membership || membership.role === "MEMBER") {
    return jsonError("FORBIDDEN", "Only designers or admins can revoke share links.", 403);
  }

  await prisma.shareLink.updateMany({
    where: { id: linkId, reportId: id },
    data: { revokedAt: new Date() },
  });

  return NextResponse.json({ status: "revoked" }, { status: 200 });
}
