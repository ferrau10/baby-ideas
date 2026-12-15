"use client";

import { useState } from "react";

const FEEDBACK_URL = process.env.NEXT_PUBLIC_DT_FEEDBACK_URL ?? "";

/** A small, quiet Feedback button. Only shown when NEXT_PUBLIC_DT_FEEDBACK_URL starts with "http". */
export function FeedbackButton() {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");

  if (!FEEDBACK_URL.startsWith("http")) return null;

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    setState("sending");
    try {
      const res = await fetch(FEEDBACK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: text.trim(), page: location.pathname }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setState("sent");
      setText("");
    } catch (err) {
      console.error("Feedback could not be sent", err);
      setState("error");
    }
  }

  function close() {
    setOpen(false);
    setState("idle");
  }

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="fixed bottom-3 right-3 z-40 rounded-full px-3 py-1.5 text-xs text-slate-500 underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-amber-500"
        >
          Feedback
        </button>
      )}
      {open && (
        <div className="fixed inset-x-0 bottom-0 z-50 mx-auto w-full max-w-md rounded-t-2xl bg-white p-4 shadow-lg ring-1 ring-slate-200">
          {state === "sent" ? (
            <div className="text-center">
              <p className="py-3 text-slate-700">Thanks, we read every note.</p>
              <button type="button" onClick={close} className="min-h-11 rounded-xl px-4 text-sm text-slate-600 underline">
                Close
              </button>
            </div>
          ) : (
            <form onSubmit={send} className="flex flex-col gap-3">
              <label htmlFor="dt-feedback-text" className="text-sm font-medium text-slate-700">
                What would you like to tell us?
              </label>
              <textarea
                id="dt-feedback-text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={4}
                maxLength={2000}
                className="w-full rounded-xl border border-slate-300 p-3 text-base"
              />
              {state === "error" && <p className="text-sm text-slate-600">That did not send. Please try again.</p>}
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={state === "sending" || !text.trim()}
                  className="min-h-11 flex-1 rounded-xl bg-amber-500 px-4 font-semibold text-white disabled:opacity-50"
                >
                  {state === "sending" ? "Sending…" : "Send"}
                </button>
                <button type="button" onClick={close} className="min-h-11 rounded-xl px-4 text-slate-600">
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </>
  );
}
