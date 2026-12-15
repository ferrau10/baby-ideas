"use client";

import { useEffect, useState } from "react";
import { useBabyState } from "@/components/baby-provider";
import type { Idea } from "@/lib/ideas";
import { findIdea } from "@/lib/sample-data";

type Loaded = { slug: string; status: "ready" | "missing" | "error"; idea: Idea | null };

/** Loads one idea by its slug: from the database, or from the demo list when the database is not connected. */
export function useIdea(slug: string): { status: "loading" | "ready" | "missing" | "error"; idea: Idea | null } {
  const { demo, ready } = useBabyState();
  const [loaded, setLoaded] = useState<Loaded | null>(null);

  useEffect(() => {
    if (!ready || demo) return;
    let cancelled = false;
    fetch(`/api/idea/${encodeURIComponent(slug)}`, { cache: "no-store" })
      .then(async (res) => {
        if (res.status === 404) return { slug, status: "missing" as const, idea: null };
        if (!res.ok) throw new Error("unavailable");
        const data = (await res.json()) as { idea: Idea };
        return { slug, status: "ready" as const, idea: data.idea };
      })
      .catch(() => ({ slug, status: "error" as const, idea: null }))
      .then((result) => !cancelled && setLoaded(result));
    return () => {
      cancelled = true;
    };
  }, [slug, ready, demo]);

  if (!ready) return { status: "loading", idea: null };
  if (demo) {
    const idea = findIdea(slug) ?? null;
    return { status: idea ? "ready" : "missing", idea };
  }
  if (loaded?.slug !== slug) return { status: "loading", idea: null };
  return { status: loaded.status, idea: loaded.idea };
}
