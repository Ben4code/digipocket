// NextAuth v5 handlers — export GET/POST from src/lib/auth.ts once configured.
import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({ status: "auth not wired up" }, { status: 501 });
}

export const POST = GET;
