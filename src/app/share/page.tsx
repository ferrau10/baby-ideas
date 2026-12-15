"use client";

import Link from "next/link";
import { useState } from "react";
import { useBaby } from "@/components/baby-provider";
import { BackLink, card } from "@/components/ui";
import { findIdea, ideas } from "@/lib/sample-data";
import { fill } from "@/lib/text";

// Demo only: a made-up link until the private share link is built (milestone 8).
const DEMO_LINK = "babyideas.vercel.app/j/k7m2q9x4";

export default function SharePage() {
  const { baby, skills, skillIds, last } = useBaby();
  const [copied, setCopied] = useState(false);
  if (!baby) return null;

  const tapped = skillIds.map((id) => skills.find((s) => s.id === id)).filter((s) => s !== undefined);
  const idea = (last && findIdea(last.ideaId)) || ideas[0];

  async function copy() {
    try {
      await navigator.clipboard.writeText(DEMO_LINK);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  async function send() {
    if (navigator.share) {
      try {
        await navigator.share({ title: `${baby?.name} on Baby ideas`, url: `https://${DEMO_LINK}` });
      } catch {
        // sharing was cancelled
      }
    } else {
      await copy();
    }
  }

  return (
    <div className="flex flex-1 flex-col">
      <BackLink href="/">Back to home</BackLink>
      <h1 className="mt-4 text-2xl font-bold text-slate-900">Share {baby.name} with your partner</h1>
      <p className="mt-1 text-slate-600">
        Send a private link. They open it and see {baby.name}&apos;s skills and the latest idea. No account, no password.
      </p>

      <div className={`${card} mt-4 p-4`}>
        <p className="text-xs font-semibold text-slate-500">Private link</p>
        <p className="mt-1 break-all rounded-lg border border-amber-100 bg-amber-50 px-3 py-2 text-sm text-slate-900">
          {DEMO_LINK}
        </p>
        <p className="mt-2 text-xs font-semibold text-amber-800">Demo: not connected yet. This link does not open anything.</p>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <button type="button" onClick={copy} className="rounded-xl bg-amber-500 py-3 font-semibold text-white hover:bg-amber-600">
            {copied ? "Copied" : "Copy link"}
          </button>
          <button
            type="button"
            onClick={send}
            className="rounded-xl border border-slate-300 bg-white py-3 font-semibold text-slate-800 hover:bg-slate-50"
          >
            Send by message
          </button>
        </div>
        <p className="mt-3 text-xs text-slate-500">
          Anyone with this link can see {baby.name}&apos;s skills, so only send it to people you trust. You can stop
          sharing any time.
        </p>
      </div>

      <p className="mt-6 text-sm font-semibold text-sky-800">What your partner sees when they open it</p>
      <div className="mt-2 rounded-2xl border border-sky-200 bg-sky-50 p-4">
        <p className="text-xs font-semibold text-sky-800">Shared by {baby.name}&apos;s parent</p>
        <h2 className="mt-1 text-xl font-bold text-slate-900">{baby.name} this week</h2>
        <p className="text-sm text-slate-600">{baby.ageMonths} months</p>

        <div className="mt-3 rounded-xl border border-sky-100 bg-white p-3">
          <h3 className="text-sm font-semibold text-slate-900">Into</h3>
          {tapped.length > 0 ? (
            <div className="mt-2 flex flex-wrap gap-2">
              {tapped.map((s) => (
                <span key={s.id} className="rounded-full bg-sky-100 px-3 py-1 text-sm text-sky-900">
                  {s.label}
                </span>
              ))}
            </div>
          ) : (
            <p className="mt-1 text-sm text-slate-600">No skills picked yet.</p>
          )}
        </div>

        <div className="mt-3 rounded-xl border border-sky-100 bg-white p-3">
          <h3 className="text-sm font-semibold text-slate-900">Try tonight</h3>
          <p className="mt-1 font-medium text-slate-800">{idea.title}</p>
          <p className="mt-1 text-sm text-slate-600">
            Grab: {idea.objects.map((o) => fill(o, baby.name)).join(", ")}.
            {last?.ideaId === idea.id && last.outcome === "worked" ? " It worked last time." : ""}
          </p>
          <Link href={`/idea/${idea.id}`} className="mt-2 inline-block py-2 text-sm text-sky-800 underline">
            See the steps
          </Link>
        </div>
      </div>

      <Link href="/" className="mt-auto self-center py-2 pt-6 text-sm text-slate-500 underline">
        Stop sharing this link
      </Link>
    </div>
  );
}
