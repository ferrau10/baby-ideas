import Link from "next/link";

export const primaryButton =
  "block w-full rounded-2xl bg-amber-500 text-center text-lg font-semibold text-white shadow hover:bg-amber-600 focus:outline-none focus:ring-4 focus:ring-amber-300";
export const smallPrimary =
  "block w-full rounded-xl bg-amber-500 py-3 text-center font-semibold text-white hover:bg-amber-600";
export const smallOutline =
  "block w-full rounded-xl border border-slate-300 bg-white py-3 text-center font-semibold text-slate-800 hover:bg-slate-50";
export const card = "rounded-2xl border border-amber-100 bg-white shadow-sm";

export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="inline-flex min-h-11 items-center self-start text-sm text-amber-800">
      &larr; {children}
    </Link>
  );
}

export function Disclaimer() {
  return <p className="mt-auto pt-8 text-center text-xs text-slate-500">Play ideas only. Not medical advice.</p>;
}

/** A calm placeholder while the app finds out which baby is on this phone. */
export function Opening() {
  return (
    <div className="flex flex-1 items-center justify-center" role="status">
      <p className="text-slate-600">Opening Baby ideas...</p>
    </div>
  );
}
