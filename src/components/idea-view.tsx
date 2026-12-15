"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useBaby } from "@/components/baby-provider";
import { BackLink, card } from "@/components/ui";
import { ideas, type Idea } from "@/lib/sample-data";
import { fill } from "@/lib/text";

export function IdeaView({ idea, index }: { idea: Idea; index: number }) {
  const router = useRouter();
  const { baby, rate } = useBaby();
  if (!baby) return null;

  const isFirst = index === 0;
  const next = ideas[(index + 1) % ideas.length];
  const name = baby.name;

  return (
    <div className="flex flex-1 flex-col">
      {isFirst ? (
        <BackLink href="/skills">Change skills</BackLink>
      ) : (
        <BackLink href={`/idea/${ideas[0].id}`}>Back to the first idea</BackLink>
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
      {!isFirst && idea.toyTip && (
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
              router.push(isFirst ? `/idea/${next.id}` : "/");
            }}
            className="rounded-xl border border-slate-300 bg-white py-3 font-semibold text-slate-800 hover:bg-slate-50"
          >
            Didn&apos;t work
          </button>
        </div>
        <button
          type="button"
          onClick={() => router.push(`/idea/${next.id}`)}
          className="w-full rounded-xl bg-amber-100 py-3 font-semibold text-amber-900 hover:bg-amber-200"
        >
          Show me another
        </button>
      </div>
    </div>
  );
}
