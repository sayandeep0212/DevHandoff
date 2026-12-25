export type Role = "ADMIN" | "DESIGNER" | "MEMBER";
export type MismatchSeverity = "MUST_FIX" | "WARNING";
export type MismatchStatus = "OPEN" | "APPROVED" | "MUST_FIX";

export interface WaitlistDoc {
  email: string;
  role: string | null;
  consentAt: string;
  createdAt: string;
}

export interface UserDoc {
  id: string;
  email: string;
  name: string | null;
  passwordHash: string;
  createdAt: string;
}

export interface TeamDoc {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
}

export interface MembershipDoc {
  userId: string;
  teamId: string;
  role: Role;
  createdAt: string;
}

export interface ProjectDoc {
  id: string;
  teamId: string;
  name: string;
  slug: string;
  createdAt: string;
}

export interface ApiTokenDoc {
  id: string;
  projectId: string;
  name: string;
  tokenHash: string;
  lastUsedAt: string | null;
  revokedAt: string | null;
  createdAt: string;
}

export interface ReportDoc {
  id: string;
  projectId: string;
  teamId: string;
  frame: string;
  score: number | null;
  coverage: number;
  commit: string | null;
  viewport: string;
  theme: "light" | "dark";
  snapshotPath: string | null;
  mismatchCount: number;
  createdAt: string;
}

export interface MismatchDoc {
  id: string;
  reportId: string;
  teamId: string;
  node: string;
  property: string;
  expected: string;
  actual: string;
  token: string | null;
  severity: MismatchSeverity;
  status: MismatchStatus;
  reason: string | null;
  decidedById: string | null;
  decidedAt: string | null;
  createdAt: string;
}

export interface ShareLinkDoc {
  id: string;
  reportId: string;
  tokenHash: string;
  expiresAt: string;
  revokedAt: string | null;
  createdAt: string;
}

export interface CurrentUser {
  id: string;
  email: string;
  name: string | null;
  createdAt: string;
  memberships: Array<{
    teamId: string;
    role: Role;
    team: { id: string; name: string; slug: string };
  }>;
}
