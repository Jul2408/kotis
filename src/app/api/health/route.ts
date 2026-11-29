import { NextResponse } from "next/server";

export async function GET() {
  const supabaseConfigured = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      !process.env.NEXT_PUBLIC_SUPABASE_URL.includes("VOTRE_PROJECT_REF")
  );

  return NextResponse.json({
    status: "ok",
    app: "kotis-epargne",
    supabaseConfigured,
    timestamp: new Date().toISOString(),
  });
}
