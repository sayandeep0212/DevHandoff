import { NextResponse } from "next/server";
import { COLLECTIONS, getDb } from "@/lib/firestore-admin";
import { hashToken } from "@/lib/crypto";
import { checkWaitlistRateLimit, waitlistSchema } from "@/lib/waitlist";
import { isAlreadyExistsError, jsonError } from "@/lib/http";

function getClientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return "local";
}

export async function POST(request: Request) {
  const rate = checkWaitlistRateLimit(getClientKey(request));
  if (!rate.allowed) {
    return jsonError(
      "RATE_LIMITED",
      "Too many signup attempts. Please try again later.",
      429,
      { "Retry-After": String(rate.retryAfterSeconds) }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("INVALID_JSON", "Request body must be valid JSON.", 400);
  }

  const parsed = waitlistSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message ?? "Invalid waitlist submission.",
      400
    );
  }

  // Silently accept honeypot hits without writing to Firestore.
  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    return NextResponse.json({ status: "ok" }, { status: 200 });
  }

  const db = getDb();
  if (!db) {
    return jsonError(
      "DB_NOT_CONFIGURED",
      "Firebase Firestore server credentials are not configured yet.",
      503
    );
  }

  const now = new Date().toISOString();
  const docId = hashToken(parsed.data.email);

  try {
    await db.collection(COLLECTIONS.waitlist).doc(docId).create({
      email: parsed.data.email,
      role: parsed.data.role ?? null,
      consentAt: now,
      createdAt: now,
    });
    return NextResponse.json({ status: "created" }, { status: 201 });
  } catch (err) {
    if (isAlreadyExistsError(err)) {
      return jsonError(
        "DUPLICATE_EMAIL",
        "This email is already on the waitlist.",
        409
      );
    }
    return jsonError(
      "INTERNAL_ERROR",
      "Unable to save waitlist signup right now.",
      500
    );
  }
}
