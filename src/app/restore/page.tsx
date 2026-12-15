"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type State = "working" | "failed" | "unavailable";

// New phone: the restore link keeps its secret after the #, so it is never sent to a server until this page asks.
export default function RestorePage() {
  const [state, setState] = useState<State>("working");

  useEffect(() => {
    const secret = window.location.hash.slice(1);
    // take the secret out of the address bar and the history right away
    window.history.replaceState(null, "", "/restore");
    if (!secret) {
      Promise.resolve().then(() => setState("failed"));
      return;
    }
    fetch("/api/restore", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret }),
    })
      .then((res) => {
        if (res.ok) window.location.replace("/");
        else setState(res.status === 404 ? "failed" : "unavailable");
      })
      .catch(() => setState("unavailable"));
  }, []);

  return (
    <div className="flex flex-1 flex-col">
      <div className="my-auto text-center">
        {state === "working" && <p className="text-slate-600">Opening your baby on this phone...</p>}
        {state === "failed" && (
          <>
            <p className="text-lg font-semibold text-slate-900">This restore link did not work.</p>
            <p className="mt-2 text-sm text-slate-600">
              Open Settings on the phone that already has your baby, and copy the restore link again.
            </p>
            <Link href="/" className="mt-4 inline-flex min-h-11 items-center text-sm text-amber-800 underline">
              Go to the start
            </Link>
          </>
        )}
        {state === "unavailable" && (
          <>
            <p className="text-lg font-semibold text-slate-900">We could not open it just now.</p>
            <p className="mt-2 text-sm text-slate-600">Check your connection and open the link again.</p>
          </>
        )}
      </div>
    </div>
  );
}
