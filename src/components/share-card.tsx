import Image from "next/image";
import type { ShareView } from "@/lib/share";
import { fill } from "@/lib/text";

/** What the partner sees. Read-only: nothing here can be tapped to change anything. */
export function ShareCard({ view }: { view: ShareView }) {
  const { name, idea } = view;
  return (
    <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4">
      <p className="text-xs font-semibold text-sky-800">Shared by {name}&apos;s parent</p>
      <h2 className="mt-1 text-xl font-bold text-slate-900">{name} this week</h2>
      <p className="text-sm text-slate-600">{view.ageMonths} months</p>

      <div className="mt-3 rounded-xl border border-sky-100 bg-white p-3">
        <h3 className="text-sm font-semibold text-slate-900">Into</h3>
        {view.skills.length > 0 ? (
          <div className="mt-2 flex flex-wrap gap-2">
            {view.skills.map((label) => (
              <span key={label} className="rounded-full bg-sky-100 px-3 py-1 text-sm text-sky-900">
                {label}
              </span>
            ))}
          </div>
        ) : (
          <p className="mt-1 text-sm text-slate-600">No skills picked yet.</p>
        )}
      </div>

      <div className="mt-3 rounded-xl border border-sky-100 bg-white p-3">
        <h3 className="text-sm font-semibold text-slate-900">Try tonight</h3>
        {idea ? (
          <>
            <p className="mt-1 font-medium text-slate-800">{idea.title}</p>
            {idea.objects.length > 0 && (
              <p className="mt-1 text-sm text-slate-600">
                Grab: {idea.objects.map((o) => fill(o, name)).join(", ")}.{idea.worked ? " It worked last time." : ""}
              </p>
            )}
            {idea.steps.length > 0 && (
              <details className="mt-2">
                <summary className="flex min-h-11 cursor-pointer items-center text-sm text-sky-800 underline">See the steps</summary>
                {idea.steps.map((s, i) => (
                  <div key={i} className="mt-3">
                    {s.image && (
                      <div className="rounded-xl border border-sky-100 bg-amber-50 p-2">
                        <Image src={s.image} alt={fill(s.alt, name)} width={120} height={90} unoptimized className="h-auto w-full" />
                      </div>
                    )}
                    <p className="mt-2 text-sm text-slate-700">
                      <span className="font-semibold">{i + 1}.</span> {fill(s.text, name)}
                    </p>
                  </div>
                ))}
                <p className="mt-3 text-xs text-slate-500">Stay close while {name} plays.</p>
              </details>
            )}
          </>
        ) : (
          <p className="mt-1 text-sm text-slate-600">No idea yet. The latest one will show up here.</p>
        )}
      </div>
    </div>
  );
}
