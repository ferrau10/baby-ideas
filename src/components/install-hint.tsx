"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { card } from "@/components/ui";
import { installHint, isIosDevice } from "@/lib/install-hint";

const KEY = "baby-ideas-install-hint-dismissed";

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

const noopSubscribe = () => () => {};
const device = () => {
  const standalone =
    window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
  return `${standalone ? "app" : "browser"}|${isIosDevice(navigator.userAgent, navigator.maxTouchPoints) ? "ios" : "other"}`;
};

/** A calm, dismissible hint on Home about adding the app to the home screen. */
export function InstallHint() {
  const [event, setEvent] = useState<InstallEvent | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const info = useSyncExternalStore(noopSubscribe, device, () => "app|other");
  const stored = useSyncExternalStore(
    noopSubscribe,
    () => {
      try {
        return window.localStorage.getItem(KEY) === "1";
      } catch {
        return false;
      }
    },
    () => true,
  );

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setEvent(e as InstallEvent);
    };
    const onInstalled = () => setEvent(null);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const mode = installHint({
    installed: info.startsWith("app"),
    dismissed: dismissed || stored,
    isIos: info.endsWith("ios"),
    canPrompt: event !== null,
  });
  if (mode === "none") return null;

  function dismiss() {
    setDismissed(true);
    try {
      window.localStorage.setItem(KEY, "1");
    } catch {
      // not saved: it will show again next time, which is fine
    }
  }

  async function add() {
    if (!event) return;
    await event.prompt();
    await event.userChoice.catch(() => undefined);
    setEvent(null);
  }

  return (
    <div className={`${card} mt-6 p-4`}>
      <p className="font-semibold text-slate-900">Keep Baby ideas on your home screen</p>
      {mode === "ios" ? (
        <p className="mt-1 text-sm text-slate-600">
          Tap the Share button in your browser, then &quot;Add to Home Screen&quot;. It opens like an app, with no browser bars.
        </p>
      ) : (
        <p className="mt-1 text-sm text-slate-600">It opens faster, like an app, with no browser bars.</p>
      )}
      <div className="mt-3 flex items-center gap-4">
        {mode === "prompt" && (
          <button type="button" onClick={add} className="rounded-xl bg-amber-500 px-5 py-3 font-semibold text-white hover:bg-amber-600">
            Add to home screen
          </button>
        )}
        <button type="button" onClick={dismiss} className="py-3 text-sm text-slate-500 underline">
          Not now
        </button>
      </div>
    </div>
  );
}
