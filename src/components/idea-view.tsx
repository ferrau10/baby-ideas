"use client";

import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useBaby } from "@/components/baby-provider";
import { BackLink, card } from "@/components/ui";
import type { Idea } from "@/lib/ideas";
import { fill } from "@/lib/text";

/** position: 1 for the first idea, 2 for the one after "Show me another", and so on. */
export function IdeaView({ idea, position }: { idea: Idea; position: number }) {
  const router = useRouter();
  const { baby, rate, nextIdea } = useBaby();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  if (!baby) return null;

  const isFirst = position === 1;
  const name = baby.name;

  async function another() {
    if (busy) return;
    setBusy(true);
    setMessage("");
    const result = await nextIdea(idea.id);
    if (!result.ok) {
      setMessage("We could not find another idea just now. Please try again.");
    } else if (!result.idea) {
      setMessage(`That's all the ideas we have for ${name} right now. Come back soon for more.`);
    } else {
      router.push(`/idea/${result.idea.id}?n=${position + 1}`);
      return;
    }
    setBusy(false);
  }

  return (
    <div className="flex flex-1 flex-col">
      {isFirst ? (
        <BackLink href="/skills">Change skills</BackLink>
      ) : (
        <button type="button" onClick={() => router.back()} className="self-start py-2 text-sm text-amber-800">
          &larr; {position === 2 ? "Back to the first idea" : "Back"}
        </button>
      )}
      <p className="mt-4 text-sm font-semibold text-amber-800">
        {isFirst ? `For ${name}, right now` : `Another one for ${name}`}
      </p>
      <h1 className="mt-1 text-3xl font-bold text-slate-900">{idea.title}</h1>
      <p className="mt-1 text-slate-600">{idea.time}</p>

      <div className={`${card} mt-5 p-4`}>
        <h2 className="font-semibold text-slate-900">{idea.objectsTitle}</h2>
        <ul className="mt-2 list-inside list-disc space-y-1 text-slate-700">
          {idea.objects.map((o) => (
            <li key={o}>{fill(o, name)}</li>
          ))}
        </ul>
      </div>

      <div className={`${card} mt-4 p-4`}>
        <h2 className="font-semibold text-slate-900">Do this</h2>
        {idea.steps.map((s, i) => (
          <div key={s.image} className={i === 0 ? "mt-3" : "mt-4"}>
            <div className="rounded-xl border border-amber-100 bg-amber-50 p-2">
              <Image src={s.image} alt={fill(s.alt, name)} width={120} height={90} unoptimized className="h-auto w-full" />
            </div>
            <p className="mt-2 text-slate-700">
              <span className="font-semibold">{i + 1}.</span> {fill(s.text, name)}
            </p>
          </div>
        ))}
      </div>

      <p className="mt-4 text-sm text-slate-600">Why: {fill(idea.why, name)}</p>
      {position === 2 && idea.toyTip && (
        <div className="mt-4 rounded-xl border border-dashed border-amber-400 p-3 text-sm text-slate-700">
          <span className="font-semibold">Toy that would help:</span> {fill(idea.toyTip, name)}
        </div>
      )}

      <div className="mt-auto space-y-3 pt-6">
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              rate(idea.id, "worked");
              router.push(`/worked?idea=${idea.id}`);
            }}
            className="rounded-xl bg-green-600 py-3 font-semibold text-white hover:bg-green-700"
          >
            <span aria-hidden="true">&#128077; </span>Worked
          </button>
          <button
            type="button"
            onClick={() => {
              rate(idea.id, "didnt");
              if (isFirst) void another();
              else router.push("/");
            }}
            className="rounded-xl border border-slate-300 bg-white py-3 font-semibold text-slate-800 hover:bg-slate-50"
          >
            Didn&apos;t work
          </button>
        </div>
        <button
          type="button"
          onClick={another}
          disabled={busy}
          className="w-full rounded-xl bg-amber-100 py-3 font-semibold text-amber-900 hover:bg-amber-200 disabled:opacity-60"
        >
          {busy ? "Finding another..." : "Show me another"}
        </button>
        {message && (
          <p role="status" className="text-center text-sm text-slate-600">
            {message}
          </p>
        )}
      </div>
    </div>
  );
}
