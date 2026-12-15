"use client";

import Link from "next/link";
import { primaryButton } from "@/components/ui";

// Shown if a screen breaks. It says nothing about what went wrong, so nothing private can leak into it.
export default function ErrorScreen({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="flex flex-1 flex-col">
      <div className="my-auto text-center">
        <p className="text-lg font-semibold text-slate-900">Something went wrong on our side.</p>
        <p className="mt-2 text-sm text-slate-600">Nothing is lost. Please try again.</p>
        <button type="button" onClick={reset} className={`${primaryButton} mt-6 py-4`}>
          Try again
        </button>
        <Link href="/" className="mt-2 inline-flex min-h-11 items-center text-sm text-amber-800 underline">
          Go to Home
        </Link>
      </div>
    </div>
  );
}
