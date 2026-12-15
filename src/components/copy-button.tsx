"use client";

import { useState } from "react";

/** Copies text to the clipboard and says "Copied". */
export function CopyButton({ text, label = "Copy link", className }: { text: string; label?: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }
  return (
    <button type="button" onClick={copy} disabled={!text} className={className ?? "rounded-xl bg-amber-500 py-3 font-semibold text-white hover:bg-amber-600 disabled:opacity-60"}>
      {copied ? "Copied" : label}
    </button>
  );
}
