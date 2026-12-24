import { NextResponse } from "next/server";

export function jsonError(
  code: string,
  message: string,
  status: number,
  headers?: HeadersInit
) {
  return NextResponse.json({ error: { code, message } }, { status, headers });
}

export function getPrismaErrorCode(err: unknown): string {
  if (typeof err === "object" && err !== null && "code" in err) {
    return String((err as { code: unknown }).code);
  }
  return "";
}
