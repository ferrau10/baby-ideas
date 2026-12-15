"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useBabyState } from "@/components/baby-provider";
import { Disclaimer, primaryButton } from "@/components/ui";

const AGES = [6, 7, 8, 9, 10, 11, 12];

export default function StartPage() {
  const router = useRouter();
  const { startBaby } = useBabyState();
  const [name, setName] = useState("");
  const [age, setAge] = useState(9);
  const trimmed = name.trim();

  function start(e: React.FormEvent) {
    e.preventDefault();
    if (!trimmed) return;
    startBaby({ name: trimmed, ageMonths: age });
    router.push("/");
  }

  return (
    <form onSubmit={start} className="flex flex-1 flex-col">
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
          className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-3 text-slate-900 placeholder:text-slate-400"
        />
        <p className="mt-4 text-sm font-semibold text-slate-700" id="age-label">
          How old is {trimmed || "your baby"}?
        </p>
        <div className="mt-2 flex flex-wrap gap-2" role="group" aria-labelledby="age-label">
          {AGES.map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={m === age}
              onClick={() => setAge(m)}
              className={
                m === age
                  ? "rounded-full border-2 border-amber-500 bg-amber-500 px-4 py-3 text-sm font-semibold text-white"
                  : "rounded-full border border-slate-300 bg-white px-4 py-3 text-sm text-slate-800"
              }
            >
              {m} mo
            </button>
          ))}
        </div>
      </div>

      <button type="submit" disabled={!trimmed} className={`${primaryButton} mt-6 py-5 disabled:opacity-50`}>
        Start
      </button>
      <p className="mt-3 text-center text-sm text-slate-600">
        No account and no password. {trimmed || "Your baby"} is remembered on this phone.
      </p>
      <Disclaimer />
    </form>
  );
}
