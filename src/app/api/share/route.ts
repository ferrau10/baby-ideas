import { NextResponse } from "next/server";
import { currentFamily } from "@/lib/family";
import { loadShareSecret, loadShareView, rotateShareSecret } from "@/lib/share-db";
import { getSupabase, supabaseConfigured } from "@/lib/supabase-server";

export const dynamic = "force-dynamic";
const noStore = { "Cache-Control": "no-store" };

// The owner's private link for their partner, plus a preview of what the partner sees.
export async function GET() {
  if (!supabaseConfigured()) return NextResponse.json({ error: "not_configured" }, { status: 503, headers: noStore });
  try {
    const family = await currentFamily();
    if (!family) return NextResponse.json({ error: "no_baby" }, { status: 401, headers: noStore });
    const db = getSupabase();
    const [secret, view] = await Promise.all([loadShareSecret(db, family.id), loadShareView(db, family)]);
    return NextResponse.json({ secret, view }, { headers: noStore });
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 503, headers: noStore });
  }
}

// Makes a new private link. The old one stops working at once.
export async function POST() {
  if (!supabaseConfigured()) return NextResponse.json({ error: "not_configured" }, { status: 503, headers: noStore });
  try {
    const family = await currentFamily();
    if (!family) return NextResponse.json({ error: "no_baby" }, { status: 401, headers: noStore });
    const secret = await rotateShareSecret(getSupabase(), family.id);
    return NextResponse.json({ secret }, { headers: noStore });
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 503, headers: noStore });
  }
}
