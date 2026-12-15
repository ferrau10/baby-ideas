"use client";

import Image from "next/image";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { fillName, ideaById } from "@/lib/ideas";
import { skillById } from "@/lib/skills";
import { actions, useRequireBaby } from "@/lib/store";
import { BackLink, Screen } from "@/components/ui";

export function IdeaScreen({ position }: { position: number }) {
  const state = useRequireBaby();
  const router = useRouter();
  const idea = state ? ideaById(state.shown[position] ?? "") : undefined;
  const missing = !!state && !idea;

  useEffect(() => {
    if (missing) router.replace("/skills");
  }, [missing, router]);

  if (!state || !idea) return null;
  const { baby, skills } = state;
  const name = baby.name;
  const isAnother = position > 0;

  const matched = idea.fits.filter((f) => skills.includes(f)).map((f) => skillById(f)?.doing);
  const why = matched.length
    ? `Why: ${name} ${matched.slice(0, 2).join(" and ")}, so ${name} is learning ${idea.learning}`
    : `Why: ${name} is learning ${idea.learning}`;

  const another = () => {
    const next = position + 1 < state.shown.length ? position + 1 : actions.showAnother();
    router.push(`/idea/${next}`);
  };

  return (
    <Screen>
      {isAnother ? (
        <BackLink href={`/idea/${position - 1}`}>
          {position === 1 ? "Back to the first idea" : "Back to the last idea"}
        </BackLink>
      ) : (
        <BackLink href="/skills">Change skills</BackLink>
      )}
      <p className="mt-4 text-sm font-semibold text-amber-800">
        {isAnother ? `Another one for ${name}` : `For ${name}, right now`}
      </p>
      <h1 className="mt-1 text-3xl font-bold text-slate-900">{idea.title}</h1>
      <p className="mt-1 text-slate-600">{idea.time}</p>

      <div className="mt-5 rounded-2xl border border-amber-100 bg-white p-4 shadow-sm">
        <h2 className="font-semibold text-slate-900">{idea.grabTitle}</h2>
        <ul className="mt-2 list-inside list-disc space-y-1 text-slate-700">
          {idea.objects.map((o) => (
            <li key={o}>{fillName(o, name)}</li>
          ))}
        </ul>
      </div>

      <div className="mt-4 rounded-2xl border border-amber-100 bg-white p-4 shadow-sm">
        <h2 className="font-semibold text-slate-900">Do this</h2>
        {idea.steps.map((step, i) => (
          <div key={step.image} className="mt-4 first:mt-3">
            <div className="rounded-xl border border-amber-100 bg-amber-50 p-2">
              <Image src={step.image} alt={step.alt} width={120} height={90} unoptimized className="h-auto w-full" />
            </div>
            <p className="mt-2 text-slate-700">
              <span className="font-semibold">{i + 1}.</span> {fillName(step.text, name)}
            </p>
          </div>
        ))}
      </div>

      <p className="mt-4 text-sm text-slate-600">Stay close while {name} plays.</p>
      <p className="mt-1 text-sm text-slate-600">{why}</p>

      {position === 1 && (
        <div className="mt-4 rounded-xl border border-dashed border-amber-400 p-3 text-sm text-slate-700">
          <span className="font-semibold">Toy that would help:</span> {fillName(idea.toyTip, name)}
        </div>
      )}

      <div className="mt-auto space-y-3 pt-6">
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              actions.giveFeedback(idea.id, "worked");
              router.push("/worked");
            }}
            className="rounded-xl bg-green-600 py-3 font-semibold text-white hover:bg-green-700"
          >
            <span aria-hidden="true">&#128077; </span>Worked
          </button>
          <button
            type="button"
            onClick={() => {
              actions.giveFeedback(idea.id, "didn't work");
              if (position === 0) another();
              else router.push("/home");
            }}
            className="rounded-xl border border-slate-300 bg-white py-3 font-semibold text-slate-800 hover:bg-slate-50"
          >
            Didn&apos;t work
          </button>
        </div>
        <button
          type="button"
          onClick={another}
          className="w-full rounded-xl bg-amber-100 py-3 font-semibold text-amber-900 hover:bg-amber-200"
        >
          Show me another
        </button>
      </div>
    </Screen>
  );
}
