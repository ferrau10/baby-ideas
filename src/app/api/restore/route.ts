import { NextResponse } from "next/server";
import { currentOwnerSecret, restoreFromSecret } from "@/lib/family";
import { supabaseConfigured } from "@/lib/supabase-server";

export const dynamic = "force-dynamic";
const noStore = { "Cache-Control": "no-store" };

// Settings: the private restore secret of the baby on this phone (only the owner's cookie can ask).
export async function GET() {
  if (!supabaseConfigured()) return NextResponse.json({ error: "not_configured" }, { status: 503, headers: noStore });
  try {
    const secret = await currentOwnerSecret();
    if (!secret) return NextResponse.json({ error: "no_baby" }, { status: 401, headers: noStore });
    return NextResponse.json({ secret }, { headers: noStore });
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 503, headers: noStore });
  }
}

// New phone: { secret } from the restore link. If it is right, this phone gets the private cookie.
export async function POST(request: Request) {
  if (!supabaseConfigured()) return NextResponse.json({ error: "not_configured" }, { status: 503, headers: noStore });
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    body = null;
  }
  const secret = typeof body === "object" && body !== null ? (body as Record<string, unknown>).secret : undefined;
  try {
    if (!(await restoreFromSecret(secret))) return NextResponse.json({ error: "not_found" }, { status: 404, headers: noStore });
    return NextResponse.json({ ok: true }, { headers: noStore });
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 503, headers: noStore });
  }
}
