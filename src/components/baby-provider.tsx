"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";

export type Baby = { name: string; ageMonths: number };
export type LastIdea = { ideaId: string; outcome: "worked" | "didnt"; at: string };

type State = { baby: Baby | null; skillIds: string[]; last: LastIdea | null };

type Ctx = State & {
  ready: boolean;
  startBaby: (baby: Baby) => void;
  setSkillIds: (ids: string[]) => void;
  rate: (ideaId: string, outcome: LastIdea["outcome"]) => void;
};

const KEY = "baby-ideas-sample";
const empty: State = { baby: null, skillIds: [], last: null };

/*
 * Sample-data stand-in: keeps the baby, skills and last idea in this browser only,
 * so the flow can be clicked end to end. Milestone 4 saves these in the database.
 */
let current: State | null = null;
const listeners = new Set<() => void>();

function read(): State {
  if (current) return current;
  try {
    const raw = window.localStorage.getItem(KEY);
    current = raw ? { ...empty, ...JSON.parse(raw) } : empty;
  } catch {
    current = empty;
  }
  return current!;
}

function write(next: State) {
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

const noopSubscribe = () => () => {};
const BabyContext = createContext<Ctx | null>(null);

export function BabyProvider({ children }: { children: React.ReactNode }) {
  const state = useSyncExternalStore(subscribe, read, () => empty);
  // false while rendering on the server and on the first browser render
  const ready = useSyncExternalStore(noopSubscribe, () => true, () => false);

  const startBaby = useCallback((baby: Baby) => write({ baby, skillIds: [], last: null }), []);
  const setSkillIds = useCallback((skillIds: string[]) => write({ ...read(), skillIds }), []);
  const rate = useCallback(
    (ideaId: string, outcome: LastIdea["outcome"]) =>
      write({ ...read(), last: { ideaId, outcome, at: new Date().toISOString() } }),
    [],
  );

  const value = useMemo(
    () => ({ ...state, ready, startBaby, setSkillIds, rate }),
    [state, ready, startBaby, setSkillIds, rate],
  );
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
