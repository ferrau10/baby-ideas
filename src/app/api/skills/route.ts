import { NextResponse } from "next/server";
import { currentFamily } from "@/lib/family";
import { loadSkills, loadTappedSkills, saveSkillTap } from "@/lib/skills-db";
import { getSupabase, supabaseConfigured } from "@/lib/supabase-server";

export const dynamic = "force-dynamic";
const noStore = { "Cache-Control": "no-store" };

// The skills list, plus the ones this phone's baby has tapped.
export async function GET() {
  if (!supabaseConfigured()) return NextResponse.json({ error: "not_configured" }, { status: 503, headers: noStore });
  try {
    const family = await currentFamily();
    if (!family) return NextResponse.json({ error: "no_baby" }, { status: 401, headers: noStore });
    const db = getSupabase();
    const [skills, tapped] = await Promise.all([loadSkills(db), loadTappedSkills(db, family.id)]);
    return NextResponse.json({ skills, tapped }, { headers: noStore });
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 503, headers: noStore });
  }
}

// Saves one tap: { skillId: "crawls", on: true }. Turning it off removes the tap.
export async function POST(request: Request) {
  if (!supabaseConfigured()) return NextResponse.json({ error: "not_configured" }, { status: 503, headers: noStore });
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    body = null;
  }
  const { skillId, on } = (typeof body === "object" && body !== null ? body : {}) as Record<string, unknown>;
  if (typeof skillId !== "string" || skillId.length > 80 || typeof on !== "boolean") {
    return NextResponse.json({ error: "bad_request" }, { status: 400, headers: noStore });
  }
  try {
    const family = await currentFamily();
    if (!family) return NextResponse.json({ error: "no_baby" }, { status: 401, headers: noStore });
    const saved = await saveSkillTap(getSupabase(), family.id, skillId, on);
    if (!saved) return NextResponse.json({ error: "unknown_skill" }, { status: 404, headers: noStore });
    return NextResponse.json({ ok: true }, { headers: noStore });
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 503, headers: noStore });
  }
}
