import { NextResponse } from "next/server";
import { isFirestoreConfigured } from "@/lib/firestore-admin";

export async function GET() {
  return NextResponse.json(
    {
      status: "ok",
      service: "devhandoff-web",
      database: "firestore",
      databaseConfigured: isFirestoreConfigured(),
      authConfigured: Boolean(process.env.AUTH_SECRET && process.env.AUTH_SECRET.length >= 16),
      timestamp: new Date().toISOString(),
    },
    { status: 200 }
  );
}
