import type { Metadata } from "next";
import { ShareCard } from "@/components/share-card";
import { Disclaimer } from "@/components/ui";
import type { ShareView } from "@/lib/share";
import { findFamilyByShareSecret, loadShareView } from "@/lib/share-db";
import { getSupabase, supabaseConfigured } from "@/lib/supabase-server";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Baby ideas",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

function Message({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col">
      <div className="my-auto text-center">
        <p className="text-lg font-semibold text-slate-900">{title}</p>
        <p className="mt-2 text-sm text-slate-600">{children}</p>
      </div>
      <Disclaimer />
    </div>
  );
}

type Loaded = { kind: "view"; view: ShareView } | { kind: "inactive" } | { kind: "unavailable" };

async function load(secret: string): Promise<Loaded> {
  try {
    const db = getSupabase();
    const family = await findFamilyByShareSecret(db, secret);
    if (!family) return { kind: "inactive" };
    return { kind: "view", view: await loadShareView(db, family) };
  } catch {
    return { kind: "unavailable" };
  }
}

// The partner's page: opened by the private share secret, no sign-in, nothing to edit.
export default async function SharePage({ params }: { params: Promise<{ secret: string }> }) {
  const { secret } = await params;
  if (!supabaseConfigured()) {
    return <Message title="Sharing is not connected yet.">Please try again a little later.</Message>;
  }
  const loaded = await load(secret);
  if (loaded.kind === "inactive") {
    return <Message title="This link is not active any more.">Ask your partner to send you their newest link.</Message>;
  }
  if (loaded.kind === "unavailable") {
    return <Message title="We could not open this just now.">Please try again in a moment.</Message>;
  }
  return (
    <div className="flex flex-1 flex-col">
      <p className="text-sm font-semibold text-amber-800">Baby ideas</p>
      <p className="mt-1 text-slate-600">A private, read-only view. Nothing here can be changed.</p>
      <div className="mt-4">
        <ShareCard view={loaded.view} />
      </div>
      <Disclaimer />
    </div>
  );
}
