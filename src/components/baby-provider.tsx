"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { usePathname, useRouter } from "next/navigation";
import { birthDateForAge } from "@/lib/baby";
import { pickIdea, type Idea, type Shown } from "@/lib/ideas";
import { ideas as demoIdeas, skills as demoSkills } from "@/lib/sample-data";
import { toggleSkill, type Skill } from "@/lib/skills";

export type Baby = { name: string; ageMonths: number };
export type LastIdea = { ideaId: string; title: string; outcome: "worked" | "didnt"; at: string };

type Local = { demoBaby: Baby | null; skillIds: string[]; last: LastIdea | null; shown: Shown[] };
export type NextIdea = { ok: true; idea: Idea | null } | { ok: false };
type StartResult = { ok: true } | { ok: false; error: string };

type Ctx = {
  baby: Baby | null;
  skillIds: string[];
  last: LastIdea | null;
  /** true once we know whether this phone already has a baby */
  ready: boolean;
  /** true when the database is not connected and the baby is kept in this browser only */
  demo: boolean;
  startBaby: (input: { name: string; ageMonths: number; birthDate?: string }) => Promise<StartResult>;
  /** The skills list: from the database, or the built-in demo list when the database is not connected. */
  skills: Skill[];
  /** "loading" until the skills are known, "error" if they could not be loaded. */
  skillsStatus: "loading" | "ready" | "error";
  /** Set when the last tap could not be saved. */
  skillsSaveError: boolean;
  retrySkills: () => void;
  /** Taps or un-taps a skill and saves it. */
  tapSkill: (id: string) => void;
  /** Picks ONE idea for now. `avoid` is the idea on screen. idea is null when nothing fits. */
  nextIdea: (avoid?: string) => Promise<NextIdea>;
  /** Saves "worked" or "didn't work" for an idea. Resolves false if it could not be saved. */
  rate: (idea: { id: string; title: string }, outcome: LastIdea["outcome"]) => Promise<boolean>;
};

const KEY = "baby-ideas-sample";
const empty: Local = { demoBaby: null, skillIds: [], last: null, shown: [] };

/*
 * The baby is saved in the database and remembered with a private cookie.
 * Skills and the last idea are still kept in this browser only (milestones 5 and 7 move them).
 * If the database is not connected yet, the baby is kept here too, so the app can still be tried.
 */
let current: Local | null = null;
const listeners = new Set<() => void>();

function read(): Local {
  if (current) return current;
  try {
    const raw = window.localStorage.getItem(KEY);
    current = raw ? { ...empty, ...JSON.parse(raw) } : empty;
  } catch {
    current = empty;
  }
  return current!;
}

function write(next: Local) {
  current = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // storage is full or blocked: keep going in memory
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

type Load = { status: "loading" | "ready" | "error"; configured: boolean; baby: Baby | null };

type ServerLast = { ideaId: string; title: string; outcome: "worked" | "didnt_work"; at: string };
const fromServer = (l: ServerLast | null): LastIdea | null =>
  l ? { ideaId: l.ideaId, title: l.title, outcome: l.outcome === "worked" ? "worked" : "didnt", at: l.at } : null;

type Remote = { status: "loading" | "ready" | "error"; skills: Skill[]; tapped: string[]; saveError: boolean };
const remoteLoading: Remote = { status: "loading", skills: [], tapped: [], saveError: false };

const BabyContext = createContext<Ctx | null>(null);

export function BabyProvider({ children }: { children: React.ReactNode }) {
  const local = useSyncExternalStore(subscribe, read, () => empty);
  const [load, setLoad] = useState<Load>({ status: "loading", configured: true, baby: null });
  const [attempt, setAttempt] = useState(0);

  // The partner's page (/j/...) has no baby of its own on this phone, so it loads nothing here.
  const isPartnerPage = usePathname().startsWith("/j/");

  useEffect(() => {
    if (isPartnerPage) return;
    let cancelled = false;
    fetch("/api/baby", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) throw new Error("unavailable");
        return (await res.json()) as { configured: boolean; baby: Baby | null };
      })
      .then((data) => !cancelled && setLoad({ status: "ready", configured: data.configured, baby: data.baby }))
      .catch(() => !cancelled && setLoad({ status: "error", configured: true, baby: null }));
    return () => {
      cancelled = true;
    };
  }, [attempt, isPartnerPage]);

  const demo = load.status === "ready" && !load.configured;
  const baby = demo ? local.demoBaby : load.baby;

  // Skills: from the database when connected (and a baby is saved), otherwise the demo list kept in this browser.
  const [remote, setRemote] = useState<Remote>(remoteLoading);
  const [skillsAttempt, setSkillsAttempt] = useState(0);
  const hasRemoteBaby = load.status === "ready" && load.configured && load.baby !== null;
  // The idea answered most recently, from the database (null: none yet, or not loaded).
  const [remoteLast, setRemoteLast] = useState<LastIdea | null>(null);

  useEffect(() => {
    if (!hasRemoteBaby) return;
    let cancelled = false;
    fetch("/api/feedback", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) throw new Error("unavailable");
        return (await res.json()) as { last: ServerLast | null };
      })
      .then((data) => !cancelled && setRemoteLast(fromServer(data.last)))
      .catch(() => !cancelled && setRemoteLast(null));
    fetch("/api/skills", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) throw new Error("unavailable");
        return (await res.json()) as { skills: Skill[]; tapped: string[] };
      })
      .then((data) => !cancelled && setRemote({ status: "ready", skills: data.skills, tapped: data.tapped, saveError: false }))
      .catch(() => !cancelled && setRemote({ ...remoteLoading, status: "error" }));
    return () => {
      cancelled = true;
    };
  }, [hasRemoteBaby, skillsAttempt]);

  const retrySkills = useCallback(() => {
    setRemote(remoteLoading);
    setSkillsAttempt((a) => a + 1);
  }, []);

  const remoteTapped = remote.tapped;
  const tapSkill = useCallback(
    (id: string) => {
      if (demo) {
        write({ ...read(), skillIds: toggleSkill(read().skillIds, id) });
        return;
      }
      const on = !remoteTapped.includes(id);
      const set = (value: boolean, saveError: boolean) =>
        setRemote((r) => ({
          ...r,
          tapped: value ? [...r.tapped.filter((t) => t !== id), id] : r.tapped.filter((t) => t !== id),
          saveError,
        }));
      set(on, false);
      fetch("/api/skills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ skillId: id, on }),
      })
        .then((res) => {
          if (!res.ok) throw new Error("not saved");
        })
        .catch(() => set(!on, true));
    },
    [demo, remoteTapped],
  );

  const startBaby = useCallback<Ctx["startBaby"]>(async ({ name, ageMonths, birthDate }) => {
    const date = birthDate || birthDateForAge(ageMonths, new Date());
    try {
      const res = await fetch("/api/baby", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, birthDate: date }),
      });
      if (res.status === 503 && ((await res.clone().json().catch(() => null)) as { error?: string } | null)?.error === "not_configured") {
        write({ ...empty, demoBaby: { name, ageMonths } });
        setLoad({ status: "ready", configured: false, baby: null });
        return { ok: true };
      }
      const data = (await res.json()) as { baby?: Baby; error?: string };
      if (!res.ok || !data.baby) return { ok: false, error: data.error ?? "We could not save just now. Please try again." };
      write(empty);
      setRemote(remoteLoading);
      setRemoteLast(null);
      setSkillsAttempt((a) => a + 1);
      setLoad({ status: "ready", configured: true, baby: data.baby });
      return { ok: true };
    } catch {
      return { ok: false, error: "We could not save just now. Please check your connection and try again." };
    }
  }, []);

  const nextIdea = useCallback<Ctx["nextIdea"]>(
    async (avoid) => {
      if (demo) {
        if (!baby) return { ok: false };
        const s = read();
        const now = new Date();
        const idea = pickIdea({
          ideas: demoIdeas,
          ageMonths: baby.ageMonths,
          skills: demoSkills,
          tappedSkillIds: s.skillIds,
          shown: s.shown,
          feedback: s.last ? [{ ideaId: s.last.ideaId, outcome: s.last.outcome === "worked" ? "worked" : "didnt_work" }] : [],
          now,
          avoid: avoid ? [avoid] : [],
        });
        if (idea) write({ ...s, shown: [...s.shown, { ideaId: idea.id, at: now.toISOString() }].slice(-100) });
        return { ok: true, idea };
      }
      try {
        const res = await fetch("/api/idea/next", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(avoid ? { avoid } : {}),
        });
        if (!res.ok) return { ok: false };
        const data = (await res.json()) as { idea: Idea | null };
        return { ok: true, idea: data.idea };
      } catch {
        return { ok: false };
      }
    },
    [demo, baby],
  );
  const rate = useCallback<Ctx["rate"]>(
    async (idea, outcome) => {
      if (demo) {
        write({ ...read(), last: { ideaId: idea.id, title: idea.title, outcome, at: new Date().toISOString() } });
        return true;
      }
      try {
        const res = await fetch("/api/feedback", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ideaId: idea.id, outcome: outcome === "worked" ? "worked" : "didnt_work" }),
        });
        if (!res.ok) return false;
        const data = (await res.json()) as { last: ServerLast | null };
        setRemoteLast(fromServer(data.last));
        return true;
      } catch {
        return false;
      }
    },
    [demo],
  );

  const value = useMemo<Ctx>(
    () => ({
      baby,
      skillIds: demo ? local.skillIds : remote.tapped,
      skills: demo ? demoSkills : remote.skills,
      skillsStatus: demo ? ("ready" as const) : remote.status,
      skillsSaveError: remote.saveError,
      retrySkills,
      tapSkill,
      last: demo ? local.last : remoteLast,
      ready: load.status === "ready",
      demo,
      startBaby,
      nextIdea,
      rate,
    }),
    [baby, demo, local.skillIds, local.last, remoteLast, remote, retrySkills, tapSkill, load.status, startBaby, nextIdea, rate],
  );

  if (isPartnerPage) return <>{children}</>;

  if (load.status === "error") {
    return (
      <div className="flex flex-1 flex-col items-center justify-center text-center">
        <p className="text-lg font-semibold text-slate-900">We could not open your saved baby just now.</p>
        <p className="mt-2 text-sm text-slate-600">Check your connection and try again. Nothing is lost.</p>
        <button
          type="button"
          onClick={() => {
            setLoad({ status: "loading", configured: true, baby: null });
            setAttempt((a) => a + 1);
          }}
          className="mt-5 rounded-xl bg-amber-500 px-6 py-3 font-semibold text-white hover:bg-amber-600"
        >
          Try again
        </button>
      </div>
    );
  }

  return <BabyContext.Provider value={value}>{children}</BabyContext.Provider>;
}

export function useBabyState(): Ctx {
  const ctx = useContext(BabyContext);
  if (!ctx) throw new Error("BabyProvider is missing");
  return ctx;
}

/** For screens that need a baby: sends a new visitor to the Start screen. */
export function useBaby(): Ctx {
  const ctx = useBabyState();
  const router = useRouter();
  useEffect(() => {
    if (ctx.ready && !ctx.baby) router.replace("/start");
  }, [ctx.ready, ctx.baby, router]);
  return ctx;
}
