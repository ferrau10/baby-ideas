import type { SupabaseClient } from "@supabase/supabase-js";
import { rowToSkill, type Skill, type SkillRow } from "./skills";

/** All skills, in the order the database gives them. */
export async function loadSkills(db: SupabaseClient): Promise<Skill[]> {
  const { data, error } = await db
    .from("skills")
    .select("slug, label, plain, from_month, sort_order, replaces, suggested_by")
    .order("sort_order", { ascending: true });
  if (error) throw new Error("Could not read the skills.");
  return ((data ?? []) as SkillRow[]).map(rowToSkill);
}

/** The slugs of the skills this family has tapped, oldest tap first (so the last ones are the newest). */
export async function loadTappedSkills(db: SupabaseClient, familyId: string): Promise<string[]> {
  const { data, error } = await db.from("baby_skills").select("created_at, skills(slug)")
    .eq("family_id", familyId)
    .order("created_at", { ascending: true });
  if (error) throw new Error("Could not read the tapped skills.");
  const rows = (data ?? []) as unknown as { skills: { slug: string } | { slug: string }[] | null }[];
  return rows.flatMap((r) => (Array.isArray(r.skills) ? r.skills : r.skills ? [r.skills] : [])).map((s) => s.slug);
}

/** Saves one tap (on) or un-tap (off). Returns false if there is no such skill. */
export async function saveSkillTap(db: SupabaseClient, familyId: string, slug: string, on: boolean): Promise<boolean> {
  const found = await db.from("skills").select("id").eq("slug", slug).maybeSingle();
  if (found.error) throw new Error("Could not read the skill.");
  if (!found.data) return false;
  const skillId = (found.data as { id: string }).id;
  const result = on
    ? await db
        .from("baby_skills")
        .upsert({ family_id: familyId, skill_id: skillId }, { onConflict: "family_id,skill_id", ignoreDuplicates: true })
    : await db.from("baby_skills").delete().eq("family_id", familyId).eq("skill_id", skillId);
  if (result.error) throw new Error("Could not save the skill.");
  return true;
}
