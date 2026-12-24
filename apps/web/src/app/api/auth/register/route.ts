import { NextResponse } from "next/server";
import { getPrisma } from "@/lib/db";
import { registerSchema, slugify } from "@/lib/api-schemas";
import { hashPassword, signSessionToken } from "@/lib/crypto";
import { getSessionCookieOptions, SESSION_COOKIE_NAME } from "@/lib/auth";
import { getPrismaErrorCode, jsonError } from "@/lib/http";

export async function POST(request: Request) {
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

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message ?? "Invalid registration details.",
      400
    );
  }

  const teamName = parsed.data.teamName ?? `${parsed.data.name ?? parsed.data.email.split("@")[0]}'s team`;
  const teamSlug = `${slugify(teamName)}-${Math.random().toString(36).slice(2, 7)}`;

  try {
    const user = await prisma.user.create({
      data: {
        email: parsed.data.email,
        name: parsed.data.name ?? null,
        passwordHash: hashPassword(parsed.data.password),
        memberships: {
          create: {
            role: "ADMIN",
            team: {
              create: {
                name: teamName,
                slug: teamSlug,
              },
            },
          },
        },
      },
      select: { id: true, email: true, name: true },
    });

    const token = signSessionToken({ id: user.id, email: user.email });
    if (!token) {
      return jsonError(
        "AUTH_NOT_CONFIGURED",
        "AUTH_SECRET (16+ chars) is required to issue sessions.",
        503
      );
    }

    const res = NextResponse.json({ user }, { status: 201 });
    res.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions());
    return res;
  } catch (err) {
    if (getPrismaErrorCode(err) === "P2002") {
      return jsonError("DUPLICATE_EMAIL", "An account with this email already exists.", 409);
    }
    return jsonError("INTERNAL_ERROR", "Could not create account.", 500);
  }
}
