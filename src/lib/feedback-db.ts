import type { SupabaseClient } from "@supabase/supabase-js";

export type Outcome = "worked" | "didnt_work";
export type LastFeedback = { ideaId: string; title: string; outcome: Outcome; at: string };

export function isOutcome(value: unknown): value is Outcome {
  return value === "worked" || value === "didnt_work";
}

/** Saves "worked" or "didn't work" for this family and idea. A new answer replaces the old one. False if no such idea. */
export async function saveFeedback(db: SupabaseClient, familyId: string, slug: string, outcome: Outcome, now = new Date()): Promise<boolean> {
  const found = await db.from("ideas").select("id").eq("slug", slug).eq("status", "approved").maybeSingle();
  if (found.error) throw new Error("Could not read the idea.");
  if (!found.data) return false;
  const { error } = await db.from("idea_feedback").upsert(
    { family_id: familyId, idea_id: (found.data as { id: string }).id, outcome, created_at: now.toISOString() },
    { onConflict: "family_id,idea_id" },
  );
  if (error) throw new Error("Could not save the feedback.");
  return true;
}

/** The idea the parent answered most recently, for "Last idea you tried" on Home. */
export async function loadLastFeedback(db: SupabaseClient, familyId: string): Promise<LastFeedback | null> {
  const { data, error } = await db
    .from("idea_feedback")
    .select("outcome, created_at, ideas(slug, title)")
    .eq("family_id", familyId)
    .order("created_at", { ascending: false })
    .limit(1);
  if (error) throw new Error("Could not read the feedback.");
  const row = ((data ?? []) as unknown as {
    outcome: Outcome;
    created_at: string;
    ideas: { slug: string; title: string } | { slug: string; title: string }[] | null;
  }[])[0];
  if (!row) return null;
  const idea = Array.isArray(row.ideas) ? row.ideas[0] : row.ideas;
  return idea ? { ideaId: idea.slug, title: idea.title, outcome: row.outcome, at: row.created_at } : null;
}
