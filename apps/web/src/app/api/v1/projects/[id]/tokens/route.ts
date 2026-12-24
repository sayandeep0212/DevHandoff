import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getPrisma } from "@/lib/db";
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
  const prisma = getPrisma();
  if (!prisma) {
    return jsonError("DB_NOT_CONFIGURED", "Database is not configured.", 503);
  }

  const { id } = await context.params;
  const project = await prisma.project.findUnique({
    where: { id },
    select: { id: true, teamId: true },
  });
  if (!project) {
    return jsonError("NOT_FOUND", "Project not found.", 404);
  }

  const membership = user.memberships.find((m) => m.teamId === project.teamId);
  if (!membership) {
    return jsonError("FORBIDDEN", "Access denied.", 403);
  }

  const tokens = await prisma.apiToken.findMany({
    where: { projectId: id },
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, lastUsedAt: true, revokedAt: true, createdAt: true },
  });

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
  const prisma = getPrisma();
  if (!prisma) {
    return jsonError("DB_NOT_CONFIGURED", "Database is not configured.", 503);
  }

  const { id } = await context.params;
  const project = await prisma.project.findUnique({
    where: { id },
    select: { id: true, teamId: true },
  });
  if (!project) {
    return jsonError("NOT_FOUND", "Project not found.", 404);
  }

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
  const record = await prisma.apiToken.create({
    data: {
      projectId: id,
      name: parsed.data.name,
      tokenHash: hashToken(rawToken),
    },
    select: { id: true, name: true, createdAt: true },
  });

  // Return raw token once; only hash is persisted in PostgreSQL.
  return NextResponse.json({ token: record, secret: rawToken }, { status: 201 });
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
  const url = new URL(request.url);
  const tokenId = url.searchParams.get("tokenId");
  if (!tokenId) {
    return jsonError("VALIDATION_ERROR", "tokenId query parameter is required.", 400);
  }

  const project = await prisma.project.findUnique({
    where: { id },
    select: { id: true, teamId: true },
  });
  if (!project) {
    return jsonError("NOT_FOUND", "Project not found.", 404);
  }

  const membership = user.memberships.find((m) => m.teamId === project.teamId);
  if (!membership || membership.role !== "ADMIN") {
    return jsonError("FORBIDDEN", "Only team admins can revoke upload tokens.", 403);
  }

  await prisma.apiToken.updateMany({
    where: { id: tokenId, projectId: id },
    data: { revokedAt: new Date() },
  });

  return NextResponse.json({ status: "revoked" }, { status: 200 });
}
