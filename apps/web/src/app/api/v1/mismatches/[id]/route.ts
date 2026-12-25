import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { COLLECTIONS, getDb } from "@/lib/firestore-admin";
import type { MismatchDoc } from "@/lib/firestore-types";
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
  const db = getDb();
  if (!db) {
    return jsonError("DB_NOT_CONFIGURED", "Firestore server credentials are not configured.", 503);
  }

  const { id } = await context.params;
  const mismatchRef = db.collection(COLLECTIONS.mismatches).doc(id);
  const mismatchSnap = await mismatchRef.get();
  if (!mismatchSnap.exists) {
    return jsonError("NOT_FOUND", "Mismatch not found.", 404);
  }
  const mismatch = mismatchSnap.data() as MismatchDoc;

  const membership = user.memberships.find((m) => m.teamId === mismatch.teamId);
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

  const decidedAt = new Date().toISOString();
  await mismatchRef.update({
    status: parsed.data.status,
    reason: parsed.data.reason ?? null,
    decidedById: user.id,
    decidedAt,
  });

  return NextResponse.json(
    {
      mismatch: {
        id,
        status: parsed.data.status,
        reason: parsed.data.reason ?? null,
        decidedAt,
        decidedBy: { id: user.id, name: user.name, email: user.email },
      },
    },
    { status: 200 }
  );
}
