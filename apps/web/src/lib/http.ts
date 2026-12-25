import { NextResponse } from "next/server";

export function jsonError(
  code: string,
  message: string,
  status: number,
  headers?: HeadersInit
) {
  return NextResponse.json({ error: { code, message } }, { status, headers });
}

export function isAlreadyExistsError(err: unknown): boolean {
  if (typeof err !== "object" || err === null) {
    return false;
  }
  const code = "code" in err ? (err as { code: unknown }).code : undefined;
  return code === 6 || code === "already-exists" || code === "ALREADY_EXISTS";
}
