import { NextResponse } from "next/server";
import { currentFamily } from "@/lib/family";
import { isOutcome, loadLastFeedback, saveFeedback } from "@/lib/feedback-db";
import { getSupabase, supabaseConfigured } from "@/lib/supabase-server";

export const dynamic = "force-dynamic";
const noStore = { "Cache-Control": "no-store" };

// The idea this phone's baby answered most recently.
export async function GET() {
  if (!supabaseConfigured()) return NextResponse.json({ error: "not_configured" }, { status: 503, headers: noStore });
  try {
    const family = await currentFamily();
    if (!family) return NextResponse.json({ error: "no_baby" }, { status: 401, headers: noStore });
    return NextResponse.json({ last: await loadLastFeedback(getSupabase(), family.id) }, { headers: noStore });
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 503, headers: noStore });
  }
}

// Saves one answer: { ideaId: "idea-slug", outcome: "worked" | "didnt_work" }.
export async function POST(request: Request) {
  if (!supabaseConfigured()) return NextResponse.json({ error: "not_configured" }, { status: 503, headers: noStore });
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    body = null;
  }
  const { ideaId, outcome } = (typeof body === "object" && body !== null ? body : {}) as Record<string, unknown>;
  if (typeof ideaId !== "string" || ideaId.length === 0 || ideaId.length > 100 || !isOutcome(outcome)) {
    return NextResponse.json({ error: "bad_request" }, { status: 400, headers: noStore });
  }
  try {
    const family = await currentFamily();
    if (!family) return NextResponse.json({ error: "no_baby" }, { status: 401, headers: noStore });
    const db = getSupabase();
    if (!(await saveFeedback(db, family.id, ideaId, outcome))) {
      return NextResponse.json({ error: "unknown_idea" }, { status: 404, headers: noStore });
    }
    return NextResponse.json({ last: await loadLastFeedback(db, family.id) }, { headers: noStore });
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 503, headers: noStore });
  }
}
