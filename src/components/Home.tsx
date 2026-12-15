"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatToday, formatWhen, pluralMonths } from "@/lib/format";
import { ideaById } from "@/lib/ideas";
import { actions, useRequireBaby } from "@/lib/store";
import { Disclaimer, Screen, bigButton } from "@/components/ui";

export function Home() {
  const state = useRequireBaby();
  const router = useRouter();
  if (!state) return null;
  const { baby, lastTried } = state;
  const now = new Date();
  const last = lastTried ? ideaById(lastTried.ideaId) : undefined;

  return (
    <Screen>
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-amber-800">Baby ideas</span>
        <Link href="/share" className="py-2 text-sm text-amber-800 underline">
          Share with your partner
        </Link>
      </div>

      <div className="mt-8">
        <p className="text-slate-600">{formatToday(now)}</p>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">Hi, what is {baby.name} up to right now?</h1>
        <p className="mt-2 text-slate-600">
          {baby.name} is {pluralMonths(baby.ageMonths)}. Tap what they do and you get one idea in a few seconds.
        </p>
      </div>

      <Link href="/skills" className={`mt-6 block text-center ${bigButton}`}>
        Get an idea for now
      </Link>

      {lastTried && last && (
        <div className="mt-8">
          <h2 className="text-sm font-semibold text-slate-700">Last idea you tried</h2>
          <button
            type="button"
            onClick={() => {
              actions.openIdea(last.id);
              router.push("/idea/0");
            }}
            className="mt-2 w-full rounded-xl border border-amber-100 bg-white p-4 text-left shadow-sm"
          >
            <p className="font-semibold text-slate-900">{last.title}</p>
            <p className="text-sm text-slate-600">
              {formatWhen(new Date(lastTried.at), now)} · {lastTried.result}
            </p>
          </button>
        </div>
      )}

      <Link href="/welcome" className="mt-4 self-start py-2 text-sm text-slate-500 underline">
        Not {baby.name}? Change baby
      </Link>
      <Disclaimer />
    </Screen>
  );
}
