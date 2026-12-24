import { cookies } from "next/headers";
import { verifySessionToken, SESSION_TTL_SECONDS } from "./crypto";
import { getPrisma } from "./db";

export const SESSION_COOKIE_NAME = "dh_session";

export function getSessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  };
}

export async function getSessionFromCookies() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) {
    return null;
  }
  return verifySessionToken(token);
}

export async function getCurrentUser() {
  const session = await getSessionFromCookies();
  if (!session) {
    return null;
  }
  const prisma = getPrisma();
  if (!prisma) {
    return null;
  }
  return prisma.user.findUnique({
    where: { id: session.sub },
    select: {
      id: true,
      email: true,
      name: true,
      createdAt: true,
      memberships: {
        select: {
          teamId: true,
          role: true,
          team: { select: { id: true, name: true, slug: true } },
        },
      },
    },
  });
}
