import { cookies } from "next/headers";
import { verifySessionToken, SESSION_TTL_SECONDS } from "./crypto";
import { COLLECTIONS, getDb } from "./firestore-admin";
import type { CurrentUser, MembershipDoc, TeamDoc, UserDoc } from "./firestore-types";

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

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const session = await getSessionFromCookies();
  if (!session) {
    return null;
  }
  const db = getDb();
  if (!db) {
    return null;
  }

  const userSnap = await db.collection(COLLECTIONS.users).doc(session.sub).get();
  if (!userSnap.exists) {
    return null;
  }
  const user = userSnap.data() as UserDoc;

  const membershipsSnap = await db
    .collection(COLLECTIONS.memberships)
    .where("userId", "==", user.id)
    .get();

  const memberships = await Promise.all(
    membershipsSnap.docs.map(async (doc) => {
      const m = doc.data() as MembershipDoc;
      const teamSnap = await db.collection(COLLECTIONS.teams).doc(m.teamId).get();
      const team = teamSnap.exists
        ? (teamSnap.data() as TeamDoc)
        : { id: m.teamId, name: "Workspace", slug: "workspace" };
      return {
        teamId: m.teamId,
        role: m.role,
        team: { id: team.id, name: team.name, slug: team.slug },
      };
    })
  );

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    createdAt: user.createdAt,
    memberships,
  };
}
