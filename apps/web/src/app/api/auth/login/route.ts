import { NextResponse } from "next/server";
import { getPrisma } from "@/lib/db";
import { loginSchema } from "@/lib/api-schemas";
import { signSessionToken, verifyPassword } from "@/lib/crypto";
import { getSessionCookieOptions, SESSION_COOKIE_NAME } from "@/lib/auth";
import { jsonError } from "@/lib/http";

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

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("VALIDATION_ERROR", "Email and password are required.", 400);
  }

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email },
    select: { id: true, email: true, name: true, passwordHash: true },
  });

  if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
    return jsonError("INVALID_CREDENTIALS", "Invalid email or password.", 401);
  }

  const token = signSessionToken({ id: user.id, email: user.email });
  if (!token) {
    return jsonError(
      "AUTH_NOT_CONFIGURED",
      "AUTH_SECRET (16+ chars) is required to issue sessions.",
      503
    );
  }

  const res = NextResponse.json(
    { user: { id: user.id, email: user.email, name: user.name } },
    { status: 200 }
  );
  res.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions());
  return res;
}
