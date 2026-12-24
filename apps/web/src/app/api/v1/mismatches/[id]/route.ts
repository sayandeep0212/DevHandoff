import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getPrisma } from "@/lib/db";
import { patchMismatchSchema } from "@/lib/api-schemas";
import { jsonError } from "@/lib/http";

export async function PATCH(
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
  const mismatch = await prisma.mismatch.findUnique({
    where: { id },
    select: {
      id: true,
      report: { select: { project: { select: { teamId: true } } } },
    },
  });

  if (!mismatch) {
    return jsonError("NOT_FOUND", "Mismatch not found.", 404);
  }

  const membership = user.memberships.find(
    (m) => m.teamId === mismatch.report.project.teamId
  );
  if (!membership || membership.role === "MEMBER") {
    return jsonError(
      "FORBIDDEN",
      "Only designers or admins can approve or mark mismatches as must fix.",
      403
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("INVALID_JSON", "Request body must be valid JSON.", 400);
  }

  const parsed = patchMismatchSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message ?? "Invalid status update.",
      400
    );
  }

  const updated = await prisma.mismatch.update({
    where: { id },
    data: {
      status: parsed.data.status,
      reason: parsed.data.reason ?? null,
      decidedById: user.id,
      decidedAt: new Date(),
    },
    select: {
      id: true,
      status: true,
      reason: true,
      decidedAt: true,
      decidedBy: { select: { id: true, name: true, email: true } },
    },
  });

  return NextResponse.json({ mismatch: updated }, { status: 200 });
}
