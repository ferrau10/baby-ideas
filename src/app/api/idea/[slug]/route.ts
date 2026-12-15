import { NextResponse } from "next/server";
import { currentFamily } from "@/lib/family";
import { loadApprovedIdea } from "@/lib/ideas-db";
import { getSupabase, supabaseConfigured } from "@/lib/supabase-server";

export const dynamic = "force-dynamic";
const noStore = { "Cache-Control": "no-store" };

// One approved idea, so the idea screen still works on reload. Draft ideas are never returned.
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  if (!supabaseConfigured()) return NextResponse.json({ error: "not_configured" }, { status: 503, headers: noStore });
  const { slug } = await params;
  if (slug.length > 100) return NextResponse.json({ error: "not_found" }, { status: 404, headers: noStore });
  try {
    if (!(await currentFamily())) return NextResponse.json({ error: "no_baby" }, { status: 401, headers: noStore });
    const idea = await loadApprovedIdea(getSupabase(), slug);
    if (!idea) return NextResponse.json({ error: "not_found" }, { status: 404, headers: noStore });
    return NextResponse.json({ idea }, { headers: noStore });
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 503, headers: noStore });
  }
}
