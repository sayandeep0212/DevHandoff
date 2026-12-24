import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getPrisma } from "@/lib/db";
import { createProjectSchema, slugify } from "@/lib/api-schemas";
import { getPrismaErrorCode, jsonError } from "@/lib/http";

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
  const projects = await prisma.project.findMany({
    where: { teamId: { in: teamIds } },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      slug: true,
      teamId: true,
      createdAt: true,
      _count: { select: { reports: true, apiTokens: true } },
    },
  });

  return NextResponse.json({ projects }, { status: 200 });
}

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return jsonError("UNAUTHORIZED", "Authentication required.", 401);
  }

  const prisma = getPrisma();
  if (!prisma) {
    return jsonError("DB_NOT_CONFIGURED", "Database is not configured.", 503);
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

  try {
    const project = await prisma.project.create({
      data: {
        teamId: membership.teamId,
        name: parsed.data.name,
        slug: slugify(parsed.data.name),
      },
      select: { id: true, name: true, slug: true, teamId: true, createdAt: true },
    });
    return NextResponse.json({ project }, { status: 201 });
  } catch (err) {
    if (getPrismaErrorCode(err) === "P2002") {
      return jsonError(
        "DUPLICATE_PROJECT",
        "A project with this slug already exists in the team.",
        409
      );
    }
    return jsonError("INTERNAL_ERROR", "Could not create project.", 500);
  }
}
