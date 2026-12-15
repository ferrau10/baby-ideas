"use client";

import Link from "next/link";
import { useBaby } from "@/components/baby-provider";
import { InstallHint } from "@/components/install-hint";
import { Disclaimer, card, primaryButton, Opening } from "@/components/ui";
import { useNow } from "@/lib/use-now";

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function dayLabel(d: Date, now: Date): string {
  const days = Math.round(
    (new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() -
      new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()) /
      86400000,
  );
  const time = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  if (days === 0) return `Today, ${time}`;
  if (days === 1) return `Yesterday, ${time}`;
  return `${d.getDate()} ${MONTHS[d.getMonth()]}, ${time}`;
}

export default function HomePage() {
  const { baby, last } = useBaby();
  const now = useNow();

  if (!baby) return <Opening />;

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-amber-800">Baby ideas</span>
        <Link href="/share" className="inline-flex min-h-11 items-center text-sm text-amber-800 underline">
          Share with your partner
        </Link>
      </div>

      <div className="mt-8">
        <p className="min-h-6 text-slate-600">
          {now ? `${DAYS[now.getDay()]}, ${now.getDate()} ${MONTHS[now.getMonth()]}` : ""}
        </p>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">What is {baby.name} up to right now?</h1>
        <p className="mt-2 text-slate-600">
          {baby.name} is {baby.ageMonths} months. Tap what your baby does and you get one idea in a few seconds.
        </p>
      </div>

      <Link href="/skills" className={`${primaryButton} mt-6 py-5`}>
        Get an idea for now
      </Link>

      {last && last.title && now && (
        <div className="mt-8">
          <h2 className="text-sm font-semibold text-slate-700">Last idea you tried</h2>
          <Link href={`/idea/${last.ideaId}`} className={`${card} mt-2 block p-4 text-left`}>
            <p className="font-semibold text-slate-900">{last.title}</p>
            <p className="text-sm text-slate-600">
              {dayLabel(new Date(last.at), now)} · {last.outcome === "worked" ? "worked" : "didn't work"}
            </p>
          </Link>
        </div>
      )}

      <InstallHint />

      <Link href="/start" className="mt-4 inline-flex min-h-11 items-center self-start text-sm text-slate-500 underline">
        Not {baby.name}? Change baby
      </Link>
      <Link href="/settings" className="inline-flex min-h-11 items-center self-start text-sm text-slate-500 underline">
        Settings
      </Link>
      <Disclaimer />
    </div>
  );
}
