import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address.").max(254).transform((v) => v.toLowerCase()),
  password: z.string().min(8, "Password must be at least 8 characters.").max(128),
  name: z.string().trim().min(1).max(80).optional(),
  teamName: z.string().trim().min(2).max(80).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email().max(254).transform((v) => v.toLowerCase()),
  password: z.string().min(1).max(128),
});

export const createProjectSchema = z.object({
  name: z.string().trim().min(2, "Project name must be at least 2 characters.").max(80),
  teamId: z.string().trim().min(1).optional(),
});

export const createTokenSchema = z.object({
  name: z.string().trim().min(2, "Token name must be at least 2 characters.").max(80),
});

export const uploadReportSchema = z.object({
  frame: z.string().trim().min(1).max(200),
  viewport: z.string().trim().min(1).max(60),
  theme: z.enum(["light", "dark"]).default("light"),
  commit: z.string().trim().max(64).optional(),
  snapshotPath: z.string().trim().max(260).optional(),
  score: z.number().int().min(0).max(100).nullable().optional(),
  coverage: z.number().int().min(0).max(100),
  mismatches: z
    .array(
      z.object({
        node: z.string().trim().min(1).max(160),
        property: z.string().trim().min(1).max(80),
        expected: z.string().max(400),
        actual: z.string().max(400),
        token: z.string().max(120).optional(),
        severity: z.enum(["MUST_FIX", "WARNING"]).default("WARNING"),
      })
    )
    .max(500)
    .default([]),
});

export const patchMismatchSchema = z.object({
  status: z.enum(["OPEN", "APPROVED", "MUST_FIX"]),
  reason: z.string().trim().max(500).optional(),
});

export const createShareLinkSchema = z.object({
  expiresInDays: z.number().int().min(1).max(90).default(7),
});

export function slugify(input: string): string {
  const base = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return base || "project";
}
