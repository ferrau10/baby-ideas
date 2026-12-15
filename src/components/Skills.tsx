"use client";

import { useRouter } from "next/navigation";
import { chooseSkills, hiddenSkillIds } from "@/lib/skills";
import { actions, useRequireBaby } from "@/lib/store";
import { BackLink, Screen, bigButton } from "@/components/ui";

export function Skills() {
  const state = useRequireBaby();
  const router = useRouter();
  if (!state) return null;
  const { baby, skills } = state;
  const { main, suggested, suggestedBecause, hiddenExample } = chooseSkills(baby.ageMonths, skills);
  const hiddenCount = hiddenSkillIds(skills).size;

  return (
    <Screen>
      <BackLink href="/home">Back</BackLink>
      <h1 className="mt-4 text-2xl font-bold text-slate-900">What does {baby.name} do these days?</h1>
      <p className="mt-1 text-sm text-slate-600">
        Things many babies do around {baby.ageMonths} months. Tap any that fit. There is no right answer.
      </p>

      <div className="mt-4 grid grid-cols-2 gap-3">
        {main.map((s) => {
          const on = skills.includes(s.id);
          return (
            <button
              key={s.id}
              type="button"
              aria-pressed={on}
              onClick={() => actions.toggleSkill(s.id)}
              className={
                on
                  ? "min-h-14 rounded-xl border-2 border-amber-500 bg-amber-100 p-4 text-left font-medium text-slate-900"
                  : "min-h-14 rounded-xl border-2 border-slate-200 bg-white p-4 text-left font-medium text-slate-900"
              }
            >
              {on && <span aria-hidden="true">&#10003; </span>}
              {s.label}
            </button>
          );
        })}
      </div>

      {suggested.length > 0 && (
        <>
          <h2 className="mt-6 text-base font-semibold text-slate-900">Maybe {baby.name} does these too?</h2>
          {suggestedBecause && (
            <p className="mt-1 text-xs text-slate-600">Picked because you tapped &quot;{suggestedBecause.label}&quot;.</p>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            {suggested.map((s) => {
              const on = skills.includes(s.id);
              return (
                <button
                  key={s.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => actions.toggleSkill(s.id)}
                  className={
                    on
                      ? "min-h-11 rounded-full border-2 border-amber-500 bg-amber-100 px-4 py-2 text-sm font-medium text-slate-900"
                      : "min-h-11 rounded-full border-2 border-slate-200 bg-white px-4 py-2 text-sm text-slate-900"
                  }
                >
                  {on && <span aria-hidden="true">&#10003; </span>}
                  {s.label}
                </button>
              );
            })}
          </div>
        </>
      )}

      <p className="mt-4 text-xs text-slate-500">
        {hiddenCount > 0 && hiddenExample
          ? `We hid earlier skills, like ${hiddenExample.label.toLowerCase()}, because ${baby.name} already does later ones. `
          : ""}
        {skills.length} picked.
      </p>

      <button
        type="button"
        onClick={() => {
          actions.startIdeas();
          router.push("/idea/0");
        }}
        className={`mt-auto ${bigButton} py-4`}
      >
        Show me one idea
      </button>
    </Screen>
  );
}
