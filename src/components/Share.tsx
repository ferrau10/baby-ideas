"use client";

import Link from "next/link";
import { useState } from "react";
import { formatShortDate, formatWhen, pluralMonths } from "@/lib/format";
import { fillName, ideaById } from "@/lib/ideas";
import { skillById } from "@/lib/skills";
import { useRequireBaby } from "@/lib/store";
import { BackLink, Screen, outlineButton, primaryButton } from "@/components/ui";

const DEMO_LINK = "your-app.vercel.app/j/demo-link";

export function Share() {
  const state = useRequireBaby();
  const [copied, setCopied] = useState(false);
  if (!state) return null;
  const { baby, skills, lastTried, shown } = state;
  const name = baby.name;
  const now = new Date();
  const skillLabels = skills.map((id) => skillById(id)?.label).filter((l): l is string => !!l);
  const latest = ideaById(lastTried?.ideaId ?? shown[shown.length - 1] ?? "");
  const latestPosition = latest ? Math.max(0, shown.indexOf(latest.id)) : 0;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(DEMO_LINK);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };
  const send = async () => {
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: `${name} on Baby ideas`, text: "Demo link, not connected yet", url: `https://${DEMO_LINK}` });
      } catch {
        // Closed without sending: nothing to do.
      }
    } else {
      await copy();
    }
  };

  return (
    <Screen>
      <BackLink href="/home">Back to home</BackLink>
      <h1 className="mt-4 text-2xl font-bold text-slate-900">Share {name} with your partner</h1>
      <p className="mt-1 text-slate-600">
        Send them a private link. They open it and see {name}&apos;s skills and the latest idea. No account, no password.
      </p>

      <div className="mt-4 rounded-2xl border border-amber-100 bg-white p-4 shadow-sm">
        <p className="rounded-lg bg-amber-100 px-3 py-2 text-xs font-semibold text-amber-900">
          Demo: not connected yet. This sample link does not open anything.
        </p>
        <p className="mt-3 text-xs font-semibold text-slate-500">Private link for your partner</p>
        <p className="mt-1 break-all rounded-lg border border-amber-100 bg-amber-50 px-3 py-2 text-sm text-slate-900">{DEMO_LINK}</p>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <button type="button" onClick={copy} className={primaryButton}>
            {copied ? "Copied" : "Copy link"}
          </button>
          <button type="button" onClick={send} className={outlineButton}>
            Send by message
          </button>
        </div>
        <p className="mt-3 text-xs text-slate-500">
          Anyone with this link can see {name}&apos;s skills, so only send it to people you trust. You can stop sharing any time.
        </p>
      </div>

      <p className="mt-6 text-sm font-semibold text-sky-800">What your partner sees when they open it</p>
      <div className="mt-2 rounded-2xl border border-sky-200 bg-sky-50 p-4">
        <p className="text-xs font-semibold text-sky-800">Shared by {name}&apos;s family</p>
        <h2 className="mt-1 text-xl font-bold text-slate-900">{name} this week</h2>
        <p className="text-sm text-slate-600">
          {pluralMonths(baby.ageMonths)} · updated today, {formatShortDate(now)}
        </p>

        <div className="mt-3 rounded-xl border border-sky-100 bg-white p-3">
          <h3 className="text-sm font-semibold text-slate-900">{name} is into</h3>
          {skillLabels.length > 0 ? (
            <div className="mt-2 flex flex-wrap gap-2">
              {skillLabels.map((l) => (
                <span key={l} className="rounded-full bg-sky-100 px-3 py-1 text-sm text-sky-900">
                  {l}
                </span>
              ))}
            </div>
          ) : (
            <p className="mt-1 text-sm text-slate-600">Nothing tapped yet.</p>
          )}
        </div>

        {latest && (
          <div className="mt-3 rounded-xl border border-sky-100 bg-white p-3">
            <h3 className="text-sm font-semibold text-slate-900">Try tonight</h3>
            <p className="mt-1 font-medium text-slate-800">{latest.title}</p>
            <p className="mt-1 text-sm text-slate-600">
              Grab: {latest.objects.map((o) => fillName(o, name)).join(", ")}.
              {lastTried?.result === "worked" && ` It worked ${formatWhen(new Date(lastTried.at), now).toLowerCase()}.`}
            </p>
            <Link href={`/idea/${latestPosition}`} className="mt-2 inline-block py-1 text-sm text-sky-800 underline">
              See the steps
            </Link>
          </div>
        )}

        <Link
          href="/skills"
          className="mt-3 block w-full rounded-xl bg-sky-600 py-3 text-center font-semibold text-white hover:bg-sky-700"
        >
          {name} did something new? Update
        </Link>
      </div>

      <Link href="/home" className="mt-auto self-center pt-6 text-sm text-slate-500 underline">
        Stop sharing this link
      </Link>
    </Screen>
  );
}
