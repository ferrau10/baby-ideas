import { NextResponse } from "next/server";
import { checkHealth } from "@/lib/health";
import { getSupabase, supabaseConfigured } from "@/lib/supabase-server";

export const dynamic = "force-dynamic";

// Open /api/health to check the app can reach the database.
export async function GET() {
  const configured = supabaseConfigured();
  const health = await checkHealth(configured, () =>
    getSupabase().from("skills").select("id", { count: "exact", head: true }),
  );
  return NextResponse.json(health, { status: health.ok ? 200 : 503, headers: { "Cache-Control": "no-store" } });
}
