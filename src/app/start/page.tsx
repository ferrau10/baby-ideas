"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useBabyState } from "@/components/baby-provider";
import { Disclaimer, primaryButton } from "@/components/ui";

const AGES = [6, 7, 8, 9, 10, 11, 12];

export default function StartPage() {
  const router = useRouter();
  const { startBaby, demo } = useBabyState();
  const [name, setName] = useState("");
  const [age, setAge] = useState(9);
  const [exact, setExact] = useState(false);
  const [birthDate, setBirthDate] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const trimmed = name.trim();
  const needsDate = exact && !birthDate;

  async function start(e: React.FormEvent) {
    e.preventDefault();
    if (!trimmed || needsDate || saving) return;
    setSaving(true);
    setError("");
    const result = await startBaby({ name: trimmed, ageMonths: age, birthDate: exact ? birthDate : undefined });
    if (result.ok) {
      router.push("/");
    } else {
      setError(result.error);
      setSaving(false);
    }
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
        {exact ? (
          <input
            type="date"
            aria-labelledby="age-label"
            value={birthDate}
            max={new Date().toISOString().slice(0, 10)}
            onChange={(e) => setBirthDate(e.target.value)}
            className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-3 text-slate-900"
          />
        ) : (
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
        )}
        <button
          type="button"
          onClick={() => setExact((v) => !v)}
          className="mt-3 inline-flex min-h-11 items-center text-sm text-amber-800 underline"
        >
          {exact ? "Pick the age in months instead" : "Know the exact birth date?"}
        </button>
      </div>

      <button type="submit" disabled={!trimmed || needsDate || saving} className={`${primaryButton} mt-6 py-5 disabled:opacity-50`}>
        {saving ? "Saving…" : "Start"}
      </button>
      {error && (
        <p role="alert" className="mt-3 text-center text-sm font-medium text-red-700">
          {error}
        </p>
      )}
      <p className="mt-3 text-center text-sm text-slate-600">
        No account and no password. {trimmed || "Your baby"} is remembered on this phone.
      </p>
      {demo && (
        <p className="mt-2 text-center text-xs font-semibold text-amber-800">
          Demo: not connected yet. {trimmed || "Your baby"} is kept in this browser only.
        </p>
      )}
      <Disclaimer />
    </form>
  );
}
