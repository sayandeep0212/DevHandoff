import { z } from "zod";

export const ALLOWED_ROLES = [
  "frontend",
  "designer",
  "design-systems",
  "fullstack",
  "other",
] as const;

export const waitlistSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Email is required.")
    .max(254, "Email is too long.")
    .email("Please enter a valid email address.")
    .transform((value) => value.toLowerCase()),
  role: z.enum(ALLOWED_ROLES).optional(),
  consent: z.literal(true, {
    message: "Please confirm consent to receive DevHandoff updates.",
  }),
  // Spam honeypot field; legitimate users leave it empty.
  website: z.string().max(500).optional(),
});

export type WaitlistInput = z.infer<typeof waitlistSchema>;

interface RateBucket {
  count: number;
  resetAt: number;
}

const RATE_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const RATE_MAX_REQUESTS = 5;

const buckets = new Map<string, RateBucket>();

export function checkWaitlistRateLimit(
  key: string,
  now = Date.now()
): { allowed: boolean; retryAfterSeconds: number } {
  const existing = buckets.get(key);

  if (!existing || now >= existing.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (existing.count >= RATE_MAX_REQUESTS) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}

export function resetWaitlistRateLimitsForTest() {
  buckets.clear();
}
