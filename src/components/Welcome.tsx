"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { actions, useAppState } from "@/lib/store";
import { Disclaimer, Screen, bigButton } from "@/components/ui";

const AGES = [6, 7, 8, 9, 10, 11, 12];

function WelcomeForm({ initialName, initialAge }: { initialName: string; initialAge: number | null }) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [age, setAge] = useState<number | null>(initialAge);
  const trimmed = name.trim();
  const ok = trimmed.length > 0 && age !== null;
  const shownName = trimmed || "your baby";

  return (
    <form
      className="flex flex-1 flex-col"
      onSubmit={(e) => {
        e.preventDefault();
        if (!ok) return;
        actions.saveBaby({ name: trimmed, ageMonths: age });
        router.push("/home");
      }}
    >
      <div className="mt-10 text-center">
        <div className="text-5xl" aria-hidden="true">
          &#129528;
        </div>
        <h1 className="mt-3 text-3xl font-bold text-slate-900">Baby ideas</h1>
        <p className="mt-2 text-slate-600">One simple play idea for right now, using things you already have at home.</p>
      </div>

      <div className="mt-8 rounded-2xl border border-amber-100 bg-white p-4 shadow-sm">
        <label htmlFor="baby-name" className="text-sm font-semibold text-slate-700">
          Baby&apos;s name
        </label>
        <input
          id="baby-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={40}
          autoComplete="off"
          placeholder="Emil"
          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-3 text-slate-900 focus:outline-none focus:ring-4 focus:ring-amber-300"
        />
        <p className="mt-4 text-sm font-semibold text-slate-700">How old is {shownName}?</p>
        <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label="Age in months">
          {AGES.map((m) => (
            <button
              key={m}
              type="button"
              role="radio"
              aria-checked={age === m}
              onClick={() => setAge(m)}
              className={
                age === m
                  ? "min-h-11 rounded-full border-2 border-amber-500 bg-amber-500 px-4 py-2 text-sm font-semibold text-white"
                  : "min-h-11 rounded-full border border-slate-300 bg-white px-4 py-2 text-sm text-slate-800"
              }
            >
              {m} mo
            </button>
          ))}
        </div>
      </div>

      <button type="submit" disabled={!ok} className={`mt-6 ${bigButton} disabled:opacity-50`}>
        Start
      </button>
      <p className="mt-3 text-center text-sm text-slate-600">
        No account and no password. {trimmed || "Your baby"} is remembered on this phone.
      </p>
      <Disclaimer />
    </form>
  );
}

export function Welcome() {
  const state = useAppState();
  if (!state.ready) return null;
  return (
    <Screen>
      <WelcomeForm
        key={state.baby?.name ?? "new"}
        initialName={state.baby?.name ?? ""}
        initialAge={state.baby?.ageMonths ?? null}
      />
    </Screen>
  );
}
