"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { useBaby } from "@/components/baby-provider";
import { IdeaView } from "@/components/idea-view";
import { BackLink, Opening } from "@/components/ui";
import { useIdea } from "@/lib/use-idea";

function IdeaScreen() {
  const { id } = useParams<{ id: string }>();
  const position = Math.min(Math.max(Math.floor(Number(useSearchParams().get("n"))) || 1, 1), 99);
  const { baby } = useBaby();
  const { status, idea } = useIdea(id);
  if (!baby) return <Opening />;

  if (status === "ready" && idea) return <IdeaView key={idea.id} idea={idea} position={position} />;

  return (
    <div className="flex flex-1 flex-col">
      <BackLink href="/skills">Change skills</BackLink>
      <div className="my-auto text-center">
        {status === "loading" && <p className="text-slate-600">Getting the idea...</p>}
        {status === "error" && (
          <>
            <p className="text-lg font-semibold text-slate-900">We could not load that idea just now.</p>
            <p className="mt-2 text-sm text-slate-600">Check your connection and try again.</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 rounded-xl bg-amber-500 px-6 py-3 font-semibold text-white hover:bg-amber-600"
            >
              Try again
            </button>
          </>
        )}
        {status === "missing" && (
          <>
            <p className="text-lg font-semibold text-slate-900">We cannot find that idea.</p>
            <Link href="/skills" className="mt-4 inline-flex min-h-11 items-center text-sm text-amber-800 underline">
              Get a new idea for {baby.name}
            </Link>
          </>
        )}
      </div>
    </div>
  );
}

export default function IdeaPage() {
  return (
    <Suspense>
      <IdeaScreen />
    </Suspense>
  );
}
