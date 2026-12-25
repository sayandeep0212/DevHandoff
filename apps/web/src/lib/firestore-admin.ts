import { cert, getApps, initializeApp, applicationDefault, type App } from "firebase-admin/app";
import { getFirestore, type Firestore } from "firebase-admin/firestore";

export function isFirestoreConfigured(): boolean {
  if (process.env.FIRESTORE_EMULATOR_HOST) {
    return true;
  }
  if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
    return true;
  }
  if (
    process.env.FIREBASE_PROJECT_ID &&
    process.env.FIREBASE_CLIENT_EMAIL &&
    process.env.FIREBASE_PRIVATE_KEY
  ) {
    return true;
  }
  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    return true;
  }
  return false;
}

function getOrInitAdminApp(): App | null {
  if (!isFirestoreConfigured()) {
    return null;
  }
  const existing = getApps()[0];
  if (existing) {
    return existing;
  }

  const projectId =
    process.env.FIREBASE_PROJECT_ID ?? process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;

  if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
    const raw = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY) as {
      project_id?: string;
      client_email?: string;
      private_key?: string;
    };
    return initializeApp({
      credential: cert({
        projectId: raw.project_id ?? projectId,
        clientEmail: raw.client_email,
        privateKey: raw.private_key?.replace(/\\n/g, "\n"),
      }),
      projectId: raw.project_id ?? projectId,
    });
  }

  if (
    process.env.FIREBASE_PROJECT_ID &&
    process.env.FIREBASE_CLIENT_EMAIL &&
    process.env.FIREBASE_PRIVATE_KEY
  ) {
    return initializeApp({
      credential: cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
      }),
      projectId: process.env.FIREBASE_PROJECT_ID,
    });
  }

  if (process.env.FIRESTORE_EMULATOR_HOST) {
    return initializeApp({ projectId: projectId ?? "devhandoff-96996" });
  }

  return initializeApp({
    credential: applicationDefault(),
    projectId,
  });
}

let cachedDb: Firestore | null = null;

export function getDb(): Firestore | null {
  if (cachedDb) {
    return cachedDb;
  }
  const app = getOrInitAdminApp();
  if (!app) {
    return null;
  }
  cachedDb = getFirestore(app);
  return cachedDb;
}

export const COLLECTIONS = {
  waitlist: "waitlist_entries",
  users: "users",
  userEmails: "user_emails",
  teams: "teams",
  memberships: "memberships",
  projects: "projects",
  apiTokens: "api_tokens",
  reports: "reports",
  mismatches: "mismatches",
  comments: "comments",
  shareLinks: "share_links",
} as const;
