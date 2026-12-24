import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json(
    {
      status: "ok",
      service: "devhandoff-web",
      databaseConfigured: Boolean(process.env.DATABASE_URL),
      authConfigured: Boolean(process.env.AUTH_SECRET && process.env.AUTH_SECRET.length >= 16),
      timestamp: new Date().toISOString(),
    },
    { status: 200 }
  );
}
