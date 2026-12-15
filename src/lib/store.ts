"use client";

import { useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { pickIdea } from "./ideas";

/**
 * Sample-data store for the click-through version. It keeps everything in this browser's
 * localStorage so the flow survives a reload. The real database comes in later milestones.
 */

export type Baby = { name: string; ageMonths: number };
export type LastTried = { ideaId: string; at: string; result: "worked" | "didn't work" };

export type AppState = {
  ready: boolean;
  baby: Baby | null;
  skills: string[];
  /** Ideas shown in the current round, in order. */
  shown: string[];
  lastTried: LastTried | null;
};

const KEY = "baby-ideas-sample-v1";
const EMPTY: AppState = { ready: true, baby: null, skills: [], shown: [], lastTried: null };
const LOADING: AppState = { ...EMPTY, ready: false };

const listeners = new Set<() => void>();
let memoryRaw: string | null = null;
let cachedRaw: string | null | undefined;
let cachedState: AppState = LOADING;

function read(): AppState {
  let raw = memoryRaw;
  try {
    raw = window.localStorage.getItem(KEY) ?? memoryRaw;
  } catch {
    // Storage blocked: the in-memory copy is used for this visit.
  }
  if (raw === cachedRaw) return cachedState;
  cachedRaw = raw;
  try {
    cachedState = raw ? { ...EMPTY, ...(JSON.parse(raw) as Partial<AppState>), ready: true } : EMPTY;
  } catch {
    cachedState = EMPTY;
  }
  return cachedState;
}

function write(next: AppState) {
  memoryRaw = JSON.stringify({ baby: next.baby, skills: next.skills, shown: next.shown, lastTried: next.lastTried });
  try {
    window.localStorage.setItem(KEY, memoryRaw);
  } catch {
    // Storage blocked: the in-memory copy is used for this visit.
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export function useAppState(): AppState {
  return useSyncExternalStore(subscribe, read, () => LOADING);
}

/** Use on every screen except the welcome: sends you to the start if there is no baby yet. */
export function useRequireBaby(): (AppState & { baby: Baby }) | null {
  const state = useAppState();
  const router = useRouter();
  useEffect(() => {
    if (state.ready && !state.baby) router.replace("/");
  }, [state.ready, state.baby, router]);
  return state.ready && state.baby ? { ...state, baby: state.baby } : null;
}

export const actions = {
  saveBaby(baby: Baby) {
    const s = read();
    const same = s.baby?.name === baby.name;
    write({ ...s, baby, skills: same ? s.skills : [], shown: same ? s.shown : [], lastTried: same ? s.lastTried : null });
  },
  toggleSkill(id: string) {
    const s = read();
    const skills = s.skills.includes(id) ? s.skills.filter((x) => x !== id) : [...s.skills, id];
    write({ ...s, skills });
  },
  /** Start a new round and return the first idea's id. */
  startIdeas(): string {
    const s = read();
    const idea = pickIdea(s.skills, []);
    write({ ...s, shown: [idea.id] });
    return idea.id;
  },
  /** Add another idea to this round and return its position. */
  showAnother(): number {
    const s = read();
    const idea = pickIdea(s.skills, s.shown);
    write({ ...s, shown: [...s.shown, idea.id] });
    return s.shown.length;
  },
  openIdea(ideaId: string) {
    write({ ...read(), shown: [ideaId] });
  },
  giveFeedback(ideaId: string, result: LastTried["result"]) {
    write({ ...read(), lastTried: { ideaId, result, at: new Date().toISOString() } });
  },
};
