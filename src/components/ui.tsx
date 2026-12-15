import Link from "next/link";
import type { ReactNode } from "react";

export const bigButton =
  "w-full rounded-2xl bg-amber-500 text-white text-lg font-semibold py-5 shadow hover:bg-amber-600 focus:outline-none focus:ring-4 focus:ring-amber-300";
export const primaryButton =
  "w-full rounded-xl bg-amber-500 text-white font-semibold py-3 hover:bg-amber-600 focus:outline-none focus:ring-4 focus:ring-amber-300";
export const outlineButton =
  "w-full rounded-xl bg-white border border-slate-300 text-slate-800 font-semibold py-3 hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-amber-300";

export function Screen({ children }: { children: ReactNode }) {
  return <div className="flex flex-1 flex-col">{children}</div>;
}

export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="self-start py-2 text-sm text-amber-800">
      &larr; {children}
    </Link>
  );
}

export function Disclaimer() {
  return <p className="mt-auto pt-8 text-center text-xs text-slate-500">Play ideas only. Not medical advice.</p>;
}
