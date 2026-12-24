import { describe, expect, it, beforeEach } from "vitest";
import {
  checkWaitlistRateLimit,
  resetWaitlistRateLimitsForTest,
  waitlistSchema,
} from "./waitlist";

describe("waitlistSchema", () => {
  it("accepts valid email, optional role, and consent", () => {
    const parsed = waitlistSchema.safeParse({
      email: "  Dev@Example.COM ",
      role: "frontend",
      consent: true,
      website: "",
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.email).toBe("dev@example.com");
      expect(parsed.data.role).toBe("frontend");
    }
  });

  it("rejects missing consent", () => {
    const parsed = waitlistSchema.safeParse({
      email: "dev@example.com",
      consent: false,
    });
    expect(parsed.success).toBe(false);
  });

  it("rejects invalid email", () => {
    const parsed = waitlistSchema.safeParse({
      email: "not-an-email",
      consent: true,
    });
    expect(parsed.success).toBe(false);
  });
});

describe("checkWaitlistRateLimit", () => {
  beforeEach(() => {
    resetWaitlistRateLimitsForTest();
  });

  it("allows up to 5 requests in the window and blocks the 6th", () => {
    const base = 1_000_000;
    for (let i = 0; i < 5; i += 1) {
      expect(checkWaitlistRateLimit("1.2.3.4", base + i).allowed).toBe(true);
    }
    const blocked = checkWaitlistRateLimit("1.2.3.4", base + 10);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });

  it("resets after the window elapses", () => {
    const base = 1_000_000;
    for (let i = 0; i < 5; i += 1) {
      checkWaitlistRateLimit("5.6.7.8", base);
    }
    expect(checkWaitlistRateLimit("5.6.7.8", base + 10 * 60 * 1000).allowed).toBe(true);
  });
});
