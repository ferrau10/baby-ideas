import type { SupabaseClient } from "@supabase/supabase-js";
import { ageInMonths } from "./baby";
import { rowToIdea, type IdeaRow } from "./ideas";
import { newSecret } from "./secrets";
import type { ShareView } from "./share";
import { currentSkills } from "./skills";
import { loadSkills, loadTappedSkills } from "./skills-db";

const MAX_SECRET = 200;

/** The family a partner link belongs to, or null if the link is wrong or was replaced. */
export async function findFamilyByShareSecret(
  db: SupabaseClient,
  secret: string,
): Promise<{ id: string; name: string; birthDate: string } | null> {
  if (!secret || secret.length > MAX_SECRET) return null;
  const { data, error } = await db.from("families").select("id, baby_name, birth_date").eq("share_secret", secret).maybeSingle();
  if (error) throw new Error("Could not read the share link.");
  if (!data) return null;
  const row = data as { id: string; baby_name: string; birth_date: string };
  return { id: row.id, name: row.baby_name, birthDate: row.birth_date };
}

export async function loadShareSecret(db: SupabaseClient, familyId: string): Promise<string> {
  const { data, error } = await db.from("families").select("share_secret").eq("id", familyId).maybeSingle();
  if (error || !data) throw new Error("Could not read the share link.");
  return (data as { share_secret: string }).share_secret;
}

/** Makes a brand new share secret. The old link stops working straight away. */
export async function rotateShareSecret(db: SupabaseClient, familyId: string): Promise<string> {
  const secret = newSecret();
  const { error } = await db.from("families").update({ share_secret: secret }).eq("id", familyId);
  if (error) throw new Error("Could not make a new share link.");
  return secret;
}

type Shown = { shown_at: string; ideas: (IdeaRow & { id: string; status: string }) | (IdeaRow & { id: string; status: string })[] | null };

/** What the partner sees: the skills the baby is into, and the latest approved idea shown. */
export async function loadShareView(
  db: SupabaseClient,
  family: { id: string; name: string; birthDate: string },
  now = new Date(),
): Promise<ShareView> {
  const [skills, tapped, shown] = await Promise.all([
    loadSkills(db),
    loadTappedSkills(db, family.id),
    db
      .from("idea_shown")
      .select(
        "shown_at, ideas(id, status, slug, title, time_label, objects_title, objects, steps, why, toy_tip, working_on, next_try, min_age_months, max_age_months, required_skills)",
      )
      .eq("family_id", family.id)
      .order("shown_at", { ascending: false })
      .limit(10),
  ]);
  if (shown.error) throw new Error("Could not read the latest idea.");

  const latest = ((shown.data ?? []) as unknown as Shown[])
    .map((r) => (Array.isArray(r.ideas) ? r.ideas[0] : r.ideas))
    .find((i) => i && i.status === "approved");

  let idea: ShareView["idea"] = null;
  if (latest) {
    const feedback = await db
      .from("idea_feedback")
      .select("outcome")
      .eq("family_id", family.id)
      .eq("idea_id", latest.id)
      .maybeSingle();
    if (feedback.error) throw new Error("Could not read the feedback.");
    const full = rowToIdea(latest);
    idea = {
      title: full.title,
      objects: full.objects,
      steps: full.steps,
      worked: (feedback.data as { outcome: string } | null)?.outcome === "worked",
    };
  }

  return {
    name: family.name,
    ageMonths: ageInMonths(family.birthDate, now),
    skills: currentSkills(skills, tapped).map((s) => s.label),
    idea,
  };
}
