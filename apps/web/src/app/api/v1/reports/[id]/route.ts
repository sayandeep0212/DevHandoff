import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getPrisma } from "@/lib/db";
import { hashToken } from "@/lib/crypto";
import { jsonError } from "@/lib/http";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const prisma = getPrisma();
  if (!prisma) {
    return jsonError("DB_NOT_CONFIGURED", "Database is not configured.", 503);
  }

  const { id } = await context.params;
  const shareParam = new URL(request.url).searchParams.get("share")?.trim();

  const report = await prisma.report.findUnique({
    where: { id },
    include: {
      project: { select: { id: true, name: true, slug: true, teamId: true } },
      mismatches: {
        orderBy: { createdAt: "asc" },
        include: {
          decidedBy: { select: { id: true, name: true, email: true } },
        },
      },
      shareLinks: {
        where: { revokedAt: null },
        orderBy: { createdAt: "desc" },
        select: { id: true, expiresAt: true, createdAt: true },
      },
    },
  });

  if (!report) {
    return jsonError("NOT_FOUND", "Report not found.", 404);
  }

  const user = await getCurrentUser();
  const membership = user?.memberships.find((m) => m.teamId === report.project.teamId);

  if (membership) {
    return NextResponse.json(
      { report, access: { mode: "member", role: membership.role } },
      { status: 200 }
    );
  }

  if (shareParam) {
    const shareLink = await prisma.shareLink.findUnique({
      where: { tokenHash: hashToken(shareParam) },
      select: { reportId: true, expiresAt: true, revokedAt: true },
    });

    if (
      shareLink &&
      shareLink.reportId === report.id &&
      !shareLink.revokedAt &&
      shareLink.expiresAt.getTime() > Date.now()
    ) {
      const { shareLinks: _hidden, ...publicReport } = report;
      return NextResponse.json(
        { report: publicReport, access: { mode: "share-link", role: "VIEWER" } },
        { status: 200 }
      );
    }

    return jsonError("INVALID_SHARE_LINK", "Share link is invalid, expired, or revoked.", 403);
  }

  return jsonError("UNAUTHORIZED", "Sign in or provide a valid share link.", 401);
}

export async function DELETE(
  _request: Request,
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
  if (!membership || membership.role !== "ADMIN") {
    return jsonError("FORBIDDEN", "Only team admins can delete reports.", 403);
  }

  await prisma.report.delete({ where: { id } });
  return NextResponse.json({ status: "deleted" }, { status: 200 });
}
