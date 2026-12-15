"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useBaby } from "@/components/baby-provider";
import { CopyButton } from "@/components/copy-button";
import { ShareCard } from "@/components/share-card";
import { BackLink, card, Opening } from "@/components/ui";
import { findIdea, ideas } from "@/lib/sample-data";
import { sharePath, type ShareView } from "@/lib/share";
import { currentSkills } from "@/lib/skills";

// Demo only (no database connected): a made-up link that opens nothing.
const DEMO_LINK = "babyideas.vercel.app/j/k7m2q9x4";

const origin = () => window.location.origin;
const noopSubscribe = () => () => {};

type Loaded = { status: "ready"; secret: string; view: ShareView } | { status: "error" };

export default function SharePage() {
  const { baby, demo, ready, skills, skillIds, last } = useBaby();
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const siteOrigin = useSyncExternalStore(noopSubscribe, origin, () => "");

  useEffect(() => {
    if (!ready || demo || !baby) return;
    let cancelled = false;
    fetch("/api/share", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) throw new Error("unavailable");
        return (await res.json()) as { secret: string; view: ShareView };
      })
      .then((data): Loaded => ({ status: "ready", secret: data.secret, view: data.view }))
      .catch((): Loaded => ({ status: "error" }))
      .then((result) => !cancelled && setLoaded(result));
    return () => {
      cancelled = true;
    };
  }, [ready, demo, baby, attempt]);

  if (!baby) return <Opening />;
  const name = baby.name;

  const demoIdea = (last && findIdea(last.ideaId)) || ideas[0];
  const demoView: ShareView = {
    name,
    ageMonths: baby.ageMonths,
    skills: currentSkills(skills, skillIds).map((s) => s.label),
    idea: {
      title: demoIdea.title,
      objects: demoIdea.objects,
      steps: demoIdea.steps,
      worked: last?.ideaId === demoIdea.id && last.outcome === "worked",
    },
  };

  const view = demo ? demoView : loaded?.status === "ready" ? loaded.view : null;
  const shown = demo ? DEMO_LINK : loaded?.status === "ready" ? `${siteOrigin.replace(/^https?:\/\//, "")}${sharePath(loaded.secret)}` : "";
  const fullLink = demo ? `https://${DEMO_LINK}` : loaded?.status === "ready" ? `${siteOrigin}${sharePath(loaded.secret)}` : "";

  async function send() {
    if (navigator.share) {
      try {
        await navigator.share({ title: `${name} on Baby ideas`, url: fullLink });
      } catch {
        // sharing was cancelled
      }
    } else {
      try {
        await navigator.clipboard.writeText(fullLink);
      } catch {
        // nothing more to do
      }
    }
  }

  async function makeNewLink() {
    setBusy(true);
    setMessage("");
    try {
      const res = await fetch("/api/share", { method: "POST" });
      if (!res.ok) throw new Error("not saved");
      const data = (await res.json()) as { secret: string };
      setLoaded((l) => (l?.status === "ready" ? { ...l, secret: data.secret } : l));
      setConfirming(false);
      setMessage("Done. The old link has stopped working. Here is your new private link.");
    } catch {
      setMessage("We could not make a new link just now. Your old link still works. Please try again.");
    }
    setBusy(false);
  }

  return (
    <div className="flex flex-1 flex-col">
      <BackLink href="/">Back to home</BackLink>
      <h1 className="mt-4 text-2xl font-bold text-slate-900">Share {name} with your partner</h1>
      <p className="mt-1 text-slate-600">
        Send a private link. They open it and see {name}&apos;s skills and the latest idea. No account, no password.
      </p>

      <div className={`${card} mt-4 p-4`}>
        <p className="text-xs font-semibold text-slate-500">Private link</p>
        {!demo && !loaded && <p className="mt-1 text-sm text-slate-600">Getting your link...</p>}
        {!demo && loaded?.status === "error" && (
          <>
            <p className="mt-1 text-sm text-slate-700">We could not get your link just now.</p>
            <button
              type="button"
              onClick={() => {
                setLoaded(null);
                setAttempt((a) => a + 1);
              }}
              className="mt-2 rounded-xl bg-amber-500 px-5 py-3 font-semibold text-white hover:bg-amber-600"
            >
              Try again
            </button>
          </>
        )}
        {shown && (
          <>
            <p className="mt-1 break-all rounded-lg border border-amber-100 bg-amber-50 px-3 py-2 text-sm text-slate-900">{shown}</p>
            {demo && <p className="mt-2 text-xs font-semibold text-amber-800">Demo: not connected yet. This link does not open anything.</p>}
            <div className="mt-3 grid grid-cols-2 gap-3">
              <CopyButton text={fullLink} />
              <button
                type="button"
                onClick={send}
                className="rounded-xl border border-slate-300 bg-white py-3 font-semibold text-slate-800 hover:bg-slate-50"
              >
                Send by message
              </button>
            </div>
            <p className="mt-3 text-xs text-slate-500">
              Anyone with this link can see {name}&apos;s skills, so only send it to people you trust. You can stop sharing any
              time.
            </p>
          </>
        )}
        {message && (
          <p role="status" className="mt-3 text-sm text-slate-700">
            {message}
          </p>
        )}
      </div>

      {view && (
        <>
          <p className="mt-6 text-sm font-semibold text-sky-800">What your partner sees when they open it</p>
          <div className="mt-2">
            <ShareCard view={view} />
          </div>
        </>
      )}

      <div className="mt-auto pt-6 text-center">
        {!demo && loaded?.status === "ready" && !confirming && (
          <button type="button" onClick={() => setConfirming(true)} className="inline-flex min-h-11 items-center text-sm text-slate-500 underline">
            Stop sharing this link
          </button>
        )}
        {confirming && (
          <div className={`${card} p-4 text-left`}>
            <p className="text-sm text-slate-700">
              The old link will stop working right away, and you get a new private link to send. Nobody loses anything.
            </p>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={makeNewLink}
                disabled={busy}
                className="rounded-xl bg-amber-500 py-3 font-semibold text-white hover:bg-amber-600 disabled:opacity-60"
              >
                {busy ? "Working..." : "Make a new link"}
              </button>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                disabled={busy}
                className="rounded-xl border border-slate-300 bg-white py-3 font-semibold text-slate-800 hover:bg-slate-50"
              >
                Keep it
              </button>
            </div>
          </div>
        )}
        {demo && (
          <Link href="/" className="inline-flex min-h-11 items-center text-sm text-slate-500 underline">
            Back to home
          </Link>
        )}
      </div>
    </div>
  );
}
