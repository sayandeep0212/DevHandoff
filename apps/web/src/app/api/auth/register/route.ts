import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { COLLECTIONS, getDb } from "@/lib/firestore-admin";
import { registerSchema, slugify } from "@/lib/api-schemas";
import { hashPassword, hashToken, signSessionToken } from "@/lib/crypto";
import { getSessionCookieOptions, SESSION_COOKIE_NAME } from "@/lib/auth";
import { jsonError } from "@/lib/http";

export async function POST(request: Request) {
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

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message ?? "Invalid registration details.",
      400
    );
  }

  const tokenCheck = signSessionToken({ id: "probe", email: parsed.data.email });
  if (!tokenCheck) {
    return jsonError(
      "AUTH_NOT_CONFIGURED",
      "AUTH_SECRET (16+ chars) is required to issue sessions.",
      503
    );
  }

  const userId = crypto.randomUUID();
  const teamId = crypto.randomUUID();
  const emailHash = hashToken(parsed.data.email);
  const teamName =
    parsed.data.teamName ?? `${parsed.data.name ?? parsed.data.email.split("@")[0]}'s team`;
  const teamSlug = `${slugify(teamName)}-${crypto.randomBytes(3).toString("hex")}`;
  const now = new Date().toISOString();

  try {
    await db.runTransaction(async (tx) => {
      const emailRef = db.collection(COLLECTIONS.userEmails).doc(emailHash);
      const emailSnap = await tx.get(emailRef);
      if (emailSnap.exists) {
        throw new Error("DUPLICATE_EMAIL");
      }

      tx.create(emailRef, { userId, email: parsed.data.email, createdAt: now });
      tx.create(db.collection(COLLECTIONS.users).doc(userId), {
        id: userId,
        email: parsed.data.email,
        name: parsed.data.name ?? null,
        passwordHash: hashPassword(parsed.data.password),
        createdAt: now,
      });
      tx.create(db.collection(COLLECTIONS.teams).doc(teamId), {
        id: teamId,
        name: teamName,
        slug: teamSlug,
        createdAt: now,
      });
      tx.create(db.collection(COLLECTIONS.memberships).doc(`${userId}_${teamId}`), {
        userId,
        teamId,
        role: "ADMIN",
        createdAt: now,
      });
    });
  } catch (err) {
    if (err instanceof Error && err.message === "DUPLICATE_EMAIL") {
      return jsonError("DUPLICATE_EMAIL", "An account with this email already exists.", 409);
    }
    return jsonError("INTERNAL_ERROR", "Could not create account.", 500);
  }

  const sessionToken = signSessionToken({ id: userId, email: parsed.data.email })!;
  const res = NextResponse.json(
    { user: { id: userId, email: parsed.data.email, name: parsed.data.name ?? null } },
    { status: 201 }
  );
  res.cookies.set(SESSION_COOKIE_NAME, sessionToken, getSessionCookieOptions());
  return res;
}
