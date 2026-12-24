import { describe, expect, it } from "vitest";
import {
  generateOpaqueToken,
  hashPassword,
  hashToken,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from "./crypto";
import { evaluateScoreDisplay, formatScoreLabel } from "./scoring";
import { slugify, uploadReportSchema } from "./api-schemas";

const TEST_SECRET = "test-secret-key-at-least-16-chars";

describe("crypto helpers", () => {
  it("hashes and verifies passwords with scrypt", () => {
    const hash = hashPassword("correct-horse-battery-staple");
    expect(hash.startsWith("scrypt:")).toBe(true);
    expect(verifyPassword("correct-horse-battery-staple", hash)).toBe(true);
    expect(verifyPassword("wrong-password", hash)).toBe(false);
  });

  it("generates opaque tokens and hashes deterministically", () => {
    const t1 = generateOpaqueToken("dhp");
    const t2 = generateOpaqueToken("dhp");
    expect(t1.startsWith("dhp_")).toBe(true);
    expect(t1).not.toBe(t2);
    expect(hashToken(t1)).toBe(hashToken(t1));
    expect(hashToken(t1)).not.toBe(hashToken(t2));
  });

  it("signs, verifies, and rejects expired/tampered session tokens", () => {
    const now = 1_700_000_000_000;
    const token = signSessionToken({ id: "u1", email: "dev@example.com" }, TEST_SECRET, now);
    expect(token).toBeTruthy();

    const verified = verifySessionToken(token!, TEST_SECRET, now + 1000);
    expect(verified?.sub).toBe("u1");
    expect(verified?.email).toBe("dev@example.com");

    expect(verifySessionToken(`${token}x`, TEST_SECRET, now)).toBeNull();
    expect(verifySessionToken(token!, "different-secret-123456", now)).toBeNull();
    expect(verifySessionToken(token!, TEST_SECRET, now + 8 * 24 * 60 * 60 * 1000)).toBeNull();
  });
});

describe("scoring helpers", () => {
  it("returns not-scored when no checks were run", () => {
    expect(formatScoreLabel(evaluateScoreDisplay(95, 100, 0))).toBe("not scored");
  });

  it("returns incomplete when coverage is below 70%", () => {
    expect(formatScoreLabel(evaluateScoreDisplay(90, 69, 10))).toBe("incomplete");
  });

  it("returns rounded score when coverage >= 70%", () => {
    expect(formatScoreLabel(evaluateScoreDisplay(82.4, 70, 10))).toBe("82/100");
  });
});

describe("api schemas", () => {
  it("validates upload report payloads", () => {
    const parsed = uploadReportSchema.safeParse({
      frame: "Pricing / Desktop",
      viewport: "1440x900",
      theme: "light",
      coverage: 90,
      score: 82,
      mismatches: [
        {
          node: "cta-primary",
          property: "background-color",
          expected: "#2563EB",
          actual: "#1E40AF",
          severity: "MUST_FIX",
        },
      ],
    });
    expect(parsed.success).toBe(true);
  });

  it("slugifies project names safely", () => {
    expect(slugify("Marketing Site v2!")).toBe("marketing-site-v2");
  });
});
