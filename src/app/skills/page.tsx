"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useBaby } from "@/components/baby-provider";
import { BackLink, primaryButton, Opening } from "@/components/ui";
import { skillView } from "@/lib/skills";

export default function SkillsPage() {
  const router = useRouter();
  const { baby, skills, skillIds, skillsStatus, skillsSaveError, retrySkills, tapSkill: tap, nextIdea } = useBaby();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  if (!baby) return <Opening />;

  async function showIdea() {
    if (busy) return;
    setBusy(true);
    setMessage("");
    const result = await nextIdea();
    if (!result.ok) {
      setMessage("We could not find an idea just now. Please try again.");
    } else if (!result.idea) {
      setMessage(`We have no idea that fits ${baby?.name} yet. Please come back soon.`);
    } else {
      router.push(`/idea/${result.idea.id}`);
      return;
    }
    setBusy(false);
  }

  if (skillsStatus !== "ready" || skills.length === 0) {
    return (
      <div className="flex flex-1 flex-col">
        <BackLink href="/">Back</BackLink>
        <div className="my-auto text-center">
          {skillsStatus === "loading" && <p className="text-slate-600">Getting {baby.name}&apos;s skills...</p>}
          {skillsStatus === "error" && (
            <>
              <p className="text-lg font-semibold text-slate-900">We could not load the skills just now.</p>
              <p className="mt-2 text-sm text-slate-600">Check your connection and try again. Nothing is lost.</p>
              <button
                type="button"
                onClick={retrySkills}
                className="mt-5 rounded-xl bg-amber-500 px-6 py-3 font-semibold text-white hover:bg-amber-600"
              >
                Try again
              </button>
            </>
          )}
          {skillsStatus === "ready" && (
            <>
              <p className="text-lg font-semibold text-slate-900">No skills to pick from yet.</p>
              <p className="mt-2 text-sm text-slate-600">Please come back a little later.</p>
            </>
          )}
        </div>
      </div>
    );
  }

  const view = skillView(skills, baby.ageMonths, skillIds);
  const firstHidden = view.hidden[0];

  return (
    <div className="flex flex-1 flex-col">
      <BackLink href="/">Back</BackLink>
      <h1 className="mt-4 text-2xl font-bold text-slate-900">What does {baby.name} do these days?</h1>
      <p className="mt-1 text-sm text-slate-600">
        Things many babies do around {baby.ageMonths} months. Tap any that fit. There is no right answer.
      </p>

      <div className="mt-4 grid grid-cols-2 gap-3">
        {view.main.map((s) => {
          const on = skillIds.includes(s.id);
          return (
            <button
              key={s.id}
              type="button"
              aria-pressed={on}
              onClick={() => tap(s.id)}
              className={`rounded-xl border-2 p-4 text-left font-medium text-slate-900 ${
                on ? "border-amber-500 bg-amber-100" : "border-slate-200 bg-white"
              }`}
            >
              {on && <span aria-hidden="true">&#10003; </span>}
              {s.label}
            </button>
          );
        })}
      </div>

      {view.later.length > 0 && (
        <>
          <h2 className="mt-6 text-base font-semibold text-slate-900">Maybe {baby.name} does these too?</h2>
          {view.suggestedBecause && (
            <p className="mt-1 text-xs text-slate-600">
              Picked because you tapped &quot;{view.suggestedBecause.label}&quot;.
            </p>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            {view.later.map((s) => {
              const on = skillIds.includes(s.id);
              return (
                <button
                  key={s.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => tap(s.id)}
                  className={`rounded-full border-2 px-4 py-3 text-sm text-slate-900 ${
                    on ? "border-amber-500 bg-amber-100 font-medium" : "border-slate-200 bg-white"
                  }`}
                >
                  {on && <span aria-hidden="true">&#10003; </span>}
                  {s.label}
                </button>
              );
            })}
          </div>
        </>
      )}

      {skillsSaveError && (
        <p role="alert" className="mt-4 text-sm text-red-700">
          We could not save that tap. Please try again.
        </p>
      )}
      <p className="mt-4 text-xs text-slate-500">
        {firstHidden &&
          `We hid earlier skills, like ${firstHidden.plain}, because ${baby.name} already does later ones. `}
        {skillIds.length > 0 && `${skillIds.length} picked.`}
      </p>

      {message && (
        <p role="status" className="mt-4 text-center text-sm text-slate-700">
          {message}
        </p>
      )}
      <button
        type="button"
        onClick={showIdea}
        disabled={busy}
        className={`${primaryButton} mt-auto py-4 disabled:opacity-60`}
      >
        {busy ? "Finding an idea..." : "Show me one idea"}
      </button>
    </div>
  );
}
