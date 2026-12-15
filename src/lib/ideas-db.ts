import type { SupabaseClient } from "@supabase/supabase-js";
import { IDEA_COLUMNS, pickIdea, rowToIdea, type Feedback, type Idea, type IdeaRow, type Shown } from "./ideas";
import type { Skill } from "./skills";
import { loadSkills, loadTappedSkills } from "./skills-db";

/** Every idea the live app may show. Draft ideas are never returned. */
export async function loadApprovedIdeas(db: SupabaseClient): Promise<Idea[]> {
  const { data, error } = await db
    .from("ideas")
    .select(IDEA_COLUMNS)
    .eq("status", "approved")
    .order("slug", { ascending: true });
  if (error) throw new Error("Could not read the ideas.");
  return ((data ?? []) as unknown as IdeaRow[]).map(rowToIdea);
}

/** One approved idea by its slug, or null. */
export async function loadApprovedIdea(db: SupabaseClient, slug: string): Promise<Idea | null> {
  const { data, error } = await db.from("ideas").select(IDEA_COLUMNS).eq("slug", slug).eq("status", "approved").maybeSingle();
  if (error) throw new Error("Could not read the idea.");
  return data ? rowToIdea(data as unknown as IdeaRow) : null;
}

type Joined = { ideas: { slug: string } | { slug: string }[] | null };
const slugOf = (j: Joined) => (Array.isArray(j.ideas) ? j.ideas[0]?.slug : j.ideas?.slug);

async function loadShown(db: SupabaseClient, familyId: string): Promise<Shown[]> {
  const { data, error } = await db
    .from("idea_shown")
    .select("shown_at, ideas(slug)")
    .eq("family_id", familyId)
    .order("shown_at", { ascending: false })
    .limit(300);
  if (error) throw new Error("Could not read what was shown.");
  return ((data ?? []) as unknown as (Joined & { shown_at: string })[]).flatMap((r) => {
    const ideaId = slugOf(r);
    return ideaId ? [{ ideaId, at: r.shown_at }] : [];
  });
}

async function loadFeedback(db: SupabaseClient, familyId: string): Promise<Feedback[]> {
  const { data, error } = await db.from("idea_feedback").select("outcome, ideas(slug)").eq("family_id", familyId);
  if (error) throw new Error("Could not read the feedback.");
  return ((data ?? []) as unknown as (Joined & { outcome: Feedback["outcome"] })[]).flatMap((r) => {
    const ideaId = slugOf(r);
    return ideaId ? [{ ideaId, outcome: r.outcome }] : [];
  });
}

/** Writes down that this idea was shown now, so it is not repeated too soon. */
export async function recordShown(db: SupabaseClient, familyId: string, slug: string): Promise<void> {
  const found = await db.from("ideas").select("id").eq("slug", slug).maybeSingle();
  if (found.error || !found.data) throw new Error("Could not find the idea.");
  const { error } = await db.from("idea_shown").insert({ family_id: familyId, idea_id: (found.data as { id: string }).id });
  if (error) throw new Error("Could not save what was shown.");
}

/** Picks one idea for this family and records that it was shown. Null if nothing fits. */
export async function pickAndRecord(
  db: SupabaseClient,
  family: { id: string; ageMonths: number },
  avoid: string[],
  now = new Date(),
): Promise<Idea | null> {
  const [ideas, skills, tapped, shown, feedback]: [Idea[], Skill[], string[], Shown[], Feedback[]] = await Promise.all([
    loadApprovedIdeas(db),
    loadSkills(db),
    loadTappedSkills(db, family.id),
    loadShown(db, family.id),
    loadFeedback(db, family.id),
  ]);
  const idea = pickIdea({ ideas, ageMonths: family.ageMonths, skills, tappedSkillIds: tapped, shown, feedback, now, avoid });
  if (idea) await recordShown(db, family.id, idea.id);
  return idea;
}
