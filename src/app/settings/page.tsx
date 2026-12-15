"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useBaby } from "@/components/baby-provider";
import { CopyButton } from "@/components/copy-button";
import { BackLink, card, Opening } from "@/components/ui";
import { restorePath } from "@/lib/share";

const origin = () => window.location.origin;
const noopSubscribe = () => () => {};

export default function SettingsPage() {
  const { baby, demo, ready } = useBaby();
  const [secret, setSecret] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [shown, setShown] = useState(false);
  const siteOrigin = useSyncExternalStore(noopSubscribe, origin, () => "");

  useEffect(() => {
    if (!ready || demo || !baby || !shown) return;
    let cancelled = false;
    fetch("/api/restore", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) throw new Error("unavailable");
        return (await res.json()) as { secret: string };
      })
      .then((data) => !cancelled && (setSecret(data.secret), setFailed(false)))
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
    };
  }, [ready, demo, baby, shown, attempt]);

  if (!baby) return <Opening />;
  const link = secret ? `${siteOrigin}${restorePath(secret)}` : "";

  return (
    <div className="flex flex-1 flex-col">
      <BackLink href="/">Back to home</BackLink>
      <h1 className="mt-4 text-2xl font-bold text-slate-900">Settings</h1>

      <div className={`${card} mt-4 p-4`}>
        <h2 className="font-semibold text-slate-900">Use {baby.name} on a new phone</h2>
        <p className="mt-1 text-sm text-slate-600">
          {baby.name} is remembered on this phone. To open {baby.name} on another phone, open your private restore link there.
        </p>

        {demo ? (
          <p className="mt-3 text-sm font-semibold text-amber-800">
            Demo: not connected yet. The restore link needs the database, so there is none to show.
          </p>
        ) : !shown ? (
          <button
            type="button"
            onClick={() => setShown(true)}
            className="mt-3 w-full rounded-xl bg-amber-500 py-3 font-semibold text-white hover:bg-amber-600"
          >
            Show my restore link
          </button>
        ) : failed ? (
          <>
            <p className="mt-3 text-sm text-slate-700">We could not get your link just now.</p>
            <button
              type="button"
              onClick={() => {
                setFailed(false);
                setAttempt((a) => a + 1);
              }}
              className="mt-2 rounded-xl bg-amber-500 px-5 py-3 font-semibold text-white hover:bg-amber-600"
            >
              Try again
            </button>
          </>
        ) : !secret ? (
          <p className="mt-3 text-sm text-slate-600">Getting your link...</p>
        ) : (
          <>
            <p className="mt-3 break-all rounded-lg border border-amber-100 bg-amber-50 px-3 py-2 text-sm text-slate-900">{link}</p>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <CopyButton text={link} label="Copy restore link" />
              <button
                type="button"
                onClick={() => setShown(false)}
                className="rounded-xl border border-slate-300 bg-white py-3 font-semibold text-slate-800 hover:bg-slate-50"
              >
                Hide it
              </button>
            </div>
          </>
        )}

        <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-slate-800">
          Keep this link private. Anyone who has it can open {baby.name}&apos;s page and change it. Do not post it or send it to
          anyone you do not trust.
        </p>
      </div>

      <p className="mt-4 text-sm text-slate-600">Want your partner to look in? Send them the share link instead. It is read-only.</p>
      <Link href="/share" className="inline-flex min-h-11 items-center self-start text-sm text-amber-800 underline">
        Open the share link screen
      </Link>
    </div>
  );
}
