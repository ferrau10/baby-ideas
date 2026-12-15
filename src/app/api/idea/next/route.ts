import { NextResponse } from "next/server";
import { ageInMonths } from "@/lib/baby";
import { currentFamily } from "@/lib/family";
import { pickAndRecord } from "@/lib/ideas-db";
import { getSupabase, supabaseConfigured } from "@/lib/supabase-server";

export const dynamic = "force-dynamic";
const noStore = { "Cache-Control": "no-store" };

// Picks ONE idea for this phone's baby. Body: { avoid?: "idea-slug" } (the idea on screen, for "Show me another").
export async function POST(request: Request) {
  if (!supabaseConfigured()) return NextResponse.json({ error: "not_configured" }, { status: 503, headers: noStore });
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    body = null;
  }
  const { avoid } = (typeof body === "object" && body !== null ? body : {}) as Record<string, unknown>;
  if (avoid !== undefined && (typeof avoid !== "string" || avoid.length > 100)) {
    return NextResponse.json({ error: "bad_request" }, { status: 400, headers: noStore });
  }
  try {
    const family = await currentFamily();
    if (!family) return NextResponse.json({ error: "no_baby" }, { status: 401, headers: noStore });
    const idea = await pickAndRecord(
      getSupabase(),
      { id: family.id, ageMonths: ageInMonths(family.birthDate, new Date()) },
      avoid ? [avoid] : [],
    );
    return NextResponse.json({ idea }, { headers: noStore });
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 503, headers: noStore });
  }
}
