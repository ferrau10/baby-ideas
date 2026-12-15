"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useBaby } from "@/components/baby-provider";
import { BackLink, card, smallOutline, smallPrimary, Opening } from "@/components/ui";
import { useIdea } from "@/lib/use-idea";
import { fill } from "@/lib/text";
import { workingOnNote } from "@/lib/working-on";

function Worked() {
  const { baby, skills, skillIds } = useBaby();
  const slug = useSearchParams().get("idea") ?? "";
  const { idea, status } = useIdea(slug);
  if (!baby) return <Opening />;
  if (!idea) {
    return (
      <div className="flex flex-1 flex-col">
        <BackLink href="/">Back to home</BackLink>
        <div className="my-auto text-center">
          {status === "loading" ? (
            <p className="text-slate-600">Getting that ready...</p>
          ) : (
            <>
              <p className="text-lg font-semibold text-slate-900">We could not show that just now.</p>
              <p className="mt-2 text-sm text-slate-600">Nothing is lost. Please go back to Home.</p>
              <Link href="/" className={`${smallPrimary} mt-5`}>
                Done
              </Link>
            </>
          )}
        </div>
      </div>
    );
  }

  // What the baby is working on comes from the newest skills; the idea's own note is the fallback.
  const note = workingOnNote(baby.name, skills, skillIds) ?? fill(idea.workingOn, baby.name);

  return (
    <div className="flex flex-1 flex-col">
      <BackLink href={`/idea/${idea.id}`}>Back</BackLink>
      <div className="mt-6 text-center">
        <div className="text-5xl" aria-hidden="true">
          &#127881;
        </div>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">Lovely, saved for {baby.name}</h1>
        <p className="mt-1 text-sm text-slate-600">Saved on this phone</p>
      </div>

      <div className={`${card} mt-6 p-5`}>
        <h2 className="font-semibold text-slate-900">What {baby.name} is working on</h2>
        <p className="mt-2 text-slate-700">{note}</p>
      </div>

      <div className={`${card} mt-4 p-5`}>
        <h2 className="font-semibold text-slate-900">Next time you could try</h2>
        <p className="mt-2 text-slate-700">{fill(idea.nextTry, baby.name)}</p>
      </div>

      <div className="mt-auto space-y-3 pt-6">
        <Link href="/share" className={smallPrimary}>
          Send to your partner
        </Link>
        <Link href="/" className={smallOutline}>
          Done
        </Link>
      </div>
    </div>
  );
}

export default function WorkedPage() {
  return (
    <Suspense>
      <Worked />
    </Suspense>
  );
}
