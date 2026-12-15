"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { fillName, ideaById } from "@/lib/ideas";
import { useRequireBaby } from "@/lib/store";
import { BackLink, Screen, outlineButton, primaryButton } from "@/components/ui";

export function Worked() {
  const state = useRequireBaby();
  const router = useRouter();
  const idea = state?.lastTried ? ideaById(state.lastTried.ideaId) : undefined;
  const missing = !!state && !idea;

  useEffect(() => {
    if (missing) router.replace("/home");
  }, [missing, router]);

  if (!state || !idea) return null;
  const name = state.baby.name;
  const position = Math.max(0, state.shown.indexOf(idea.id));

  return (
    <Screen>
      <BackLink href={`/idea/${position}`}>Back</BackLink>
      <div className="mt-6 text-center">
        <div className="text-5xl" aria-hidden="true">
          &#127881;
        </div>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">Lovely, saved for {name}</h1>
        <p className="mt-1 text-sm text-slate-600">Saved on this phone</p>
      </div>

      <div className="mt-6 rounded-2xl border border-amber-100 bg-white p-5 shadow-sm">
        <h2 className="font-semibold text-slate-900">What {name} is working on</h2>
        <p className="mt-2 text-slate-700">{idea.workingOn}</p>
      </div>

      <div className="mt-4 rounded-2xl border border-amber-100 bg-white p-5 shadow-sm">
        <h2 className="font-semibold text-slate-900">Next time you could try</h2>
        <p className="mt-2 text-slate-700">{fillName(idea.nextTime, name)}</p>
      </div>

      <div className="mt-auto space-y-3 pt-6">
        <Link href="/share" className={`block text-center ${primaryButton}`}>
          Send to your partner
        </Link>
        <Link href="/home" className={`block text-center ${outlineButton}`}>
          Done
        </Link>
      </div>
    </Screen>
  );
}
