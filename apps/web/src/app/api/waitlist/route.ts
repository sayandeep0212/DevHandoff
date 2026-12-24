import { NextResponse } from "next/server";
import { getPrisma } from "@/lib/db";
import { checkWaitlistRateLimit, waitlistSchema } from "@/lib/waitlist";

function jsonError(code: string, message: string, status: number, headers?: HeadersInit) {
  return NextResponse.json({ error: { code, message } }, { status, headers });
}

function getClientKey(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return "local";
}

export async function POST(request: Request) {
  const clientKey = getClientKey(request);
  const rate = checkWaitlistRateLimit(clientKey);
  if (!rate.allowed) {
    return jsonError(
      "RATE_LIMITED",
      "Too many signup attempts. Please try again later.",
      429,
      { "Retry-After": String(rate.retryAfterSeconds) }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError("INVALID_JSON", "Request body must be valid JSON.", 400);
  }

  const parsed = waitlistSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0];
    return jsonError(
      "VALIDATION_ERROR",
      firstIssue?.message ?? "Invalid waitlist submission.",
      400
    );
  }

  // Silently accept honeypot hits without writing to the database.
  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    return NextResponse.json({ status: "ok" }, { status: 200 });
  }

  const prisma = getPrisma();
  if (!prisma) {
    return jsonError(
      "DB_NOT_CONFIGURED",
      "Waitlist database is not configured yet. Set DATABASE_URL and run the Prisma migration.",
      503
    );
  }

  try {
    await prisma.waitlistEntry.create({
      data: {
        email: parsed.data.email,
        role: parsed.data.role ?? null,
        consentAt: new Date(),
      },
    });
    return NextResponse.json({ status: "created" }, { status: 201 });
  } catch (err: unknown) {
    const code =
      typeof err === "object" && err !== null && "code" in err
        ? String((err as { code: unknown }).code)
        : "";
    if (code === "P2002") {
      return jsonError(
        "DUPLICATE_EMAIL",
        "This email is already on the waitlist.",
        409
      );
    }
    return jsonError(
      "INTERNAL_ERROR",
      "Unable to save waitlist signup right now.",
      500
    );
  }
}
