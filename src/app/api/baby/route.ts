import { NextResponse } from "next/server";
import { ageInMonths, parseNewBaby } from "@/lib/baby";
import { createFamily, currentBaby, setOwnerCookie } from "@/lib/family";
import { supabaseConfigured } from "@/lib/supabase-server";

export const dynamic = "force-dynamic";
const noStore = { "Cache-Control": "no-store" };

// Who is this phone? Reads the private cookie and returns the baby's name and age.
export async function GET() {
  if (!supabaseConfigured()) return NextResponse.json({ configured: false, baby: null }, { headers: noStore });
  try {
    return NextResponse.json({ configured: true, baby: await currentBaby() }, { headers: noStore });
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 503, headers: noStore });
  }
}

// Start: saves the baby, creates the private secrets and keeps this phone signed in with a cookie.
export async function POST(request: Request) {
  if (!supabaseConfigured()) {
    return NextResponse.json({ error: "not_configured" }, { status: 503, headers: noStore });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Please check what you typed." }, { status: 400, headers: noStore });
  }
  const parsed = parseNewBaby(body, new Date());
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400, headers: noStore });

  try {
    await setOwnerCookie(await createFamily(parsed.baby));
    const baby = { name: parsed.baby.name, ageMonths: ageInMonths(parsed.baby.birthDate, new Date()) };
    return NextResponse.json({ configured: true, baby }, { headers: noStore });
  } catch {
    return NextResponse.json({ error: "We could not save just now. Please try again." }, { status: 503, headers: noStore });
  }
}
