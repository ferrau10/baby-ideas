import type { Skill } from "./skills";

export type IdeaStep = { text: string; image: string; alt: string };

export type Idea = {
  /** The idea's short name in the database (its slug). */
  id: string;
  title: string;
  time: string;
  objectsTitle: string;
  objects: string[];
  steps: IdeaStep[];
  why: string;
  toyTip?: string;
  workingOn: string;
  nextTry: string;
  minAgeMonths: number;
  maxAgeMonths: number;
  /** Skills the baby needs before this idea fits. */
  requiredSkills: string[];
};

/** A row of the ideas table (or of supabase/seed/ideas.json). */
export type IdeaRow = {
  slug: string;
  title: string;
  time_label: string;
  objects_title: string;
  objects: string[] | null;
  steps: unknown;
  why: string;
  toy_tip: string | null;
  working_on: string;
  next_try: string;
  min_age_months: number;
  max_age_months: number;
  required_skills: string[] | null;
};

export const IDEA_COLUMNS =
  "slug, title, time_label, objects_title, objects, steps, why, toy_tip, working_on, next_try, min_age_months, max_age_months, required_skills";

function toSteps(value: unknown): IdeaStep[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((s): s is Record<string, unknown> => typeof s === "object" && s !== null)
    .map((s) => ({ text: String(s.text ?? ""), image: String(s.image ?? ""), alt: String(s.alt ?? "") }))
    .filter((s) => s.text !== "");
}

export function rowToIdea(row: IdeaRow): Idea {
  return {
    id: row.slug,
    title: row.title,
    time: row.time_label,
    objectsTitle: row.objects_title,
    objects: row.objects ?? [],
    steps: toSteps(row.steps),
    why: row.why,
    toyTip: row.toy_tip ?? undefined,
    workingOn: row.working_on,
    nextTry: row.next_try,
    minAgeMonths: row.min_age_months,
    maxAgeMonths: row.max_age_months,
    requiredSkills: row.required_skills ?? [],
  };
}

// ---- Picking one idea -------------------------------------------------------------------------

/** An idea shown in the last this-many days is not shown again, unless there is nothing else. */
export const RECENT_DAYS = 7;

export type Shown = { ideaId: string; at: string };
export type Feedback = { ideaId: string; outcome: "worked" | "didnt_work" };

export type PickInput = {
  /** Only ideas the app may show (approved ones). */
  ideas: Idea[];
  ageMonths: number;
  /** Every skill, so that a later skill can stand in for the earlier ones it replaces. */
  skills: Skill[];
  tappedSkillIds: string[];
  shown: Shown[];
  feedback: Feedback[];
  now: Date;
  /** Ideas not to pick right now, such as the one on screen when "Show me another" is tapped. */
  avoid?: string[];
};

/** What the baby can do: the tapped skills plus the earlier ones they replace (walks covers crawls). */
export function effectiveSkills(skills: Skill[], tappedIds: string[]): Set<string> {
  const have = new Set(tappedIds);
  for (const s of skills) if (tappedIds.includes(s.id)) s.replaces.forEach((id) => have.add(id));
  return have;
}

const normalise = (object: string) =>
  object
    .toLowerCase()
    .replace(/^(\d+|an?|the|some)\s+/, "")
    .trim();

/** How alike two ideas are: skills they need in common plus objects they use in common. */
export function similarity(a: Idea, b: Idea): number {
  const skills = a.requiredSkills.filter((s) => b.requiredSkills.includes(s)).length;
  const objects = new Set(b.objects.map(normalise));
  return skills + a.objects.filter((o) => objects.has(normalise(o))).length;
}

/**
 * Picks ONE idea, or null if nothing fits. In order:
 * 1. The baby's age is inside the idea's age window.
 * 2. The baby can already do every skill the idea needs.
 * 3. Never one the parent marked "didn't work", and never one in `avoid`.
 * 4. Not one shown in the last RECENT_DAYS days. If that leaves nothing, the one shown longest ago.
 * Then prefer ideas like ones that worked, then ideas that fit more of what the baby does,
 * then ideas not seen before, then the order of the list.
 */
export function pickIdea(input: PickInput): Idea | null {
  const have = effectiveSkills(input.skills, input.tappedSkillIds);
  const failed = new Set(input.feedback.filter((f) => f.outcome === "didnt_work").map((f) => f.ideaId));
  const avoid = new Set(input.avoid ?? []);
  const worked = input.ideas.filter((i) => input.feedback.some((f) => f.ideaId === i.id && f.outcome === "worked"));

  const fits = input.ideas.filter(
    (i) =>
      i.minAgeMonths <= input.ageMonths &&
      input.ageMonths <= i.maxAgeMonths &&
      i.requiredSkills.every((s) => have.has(s)) &&
      !failed.has(i.id) &&
      !avoid.has(i.id),
  );

  const lastShown = new Map<string, number>();
  for (const s of input.shown) {
    const t = Date.parse(s.at);
    if (!Number.isNaN(t) && t > (lastShown.get(s.ideaId) ?? -Infinity)) lastShown.set(s.ideaId, t);
  }
  const cutoff = input.now.getTime() - RECENT_DAYS * 86400000;
  const fresh = fits.filter((i) => (lastShown.get(i.id) ?? -Infinity) < cutoff);
  const pool = fresh.length > 0 ? fresh : fits;

  const order = new Map(input.ideas.map((i, n) => [i.id, n]));
  const score = (i: Idea) => worked.reduce((sum, w) => sum + (w.id === i.id ? 0 : similarity(i, w)), 0);
  const ranked = [...pool].sort(
    (a, b) =>
      score(b) - score(a) ||
      b.requiredSkills.length - a.requiredSkills.length ||
      (lastShown.get(a.id) ?? -Infinity) - (lastShown.get(b.id) ?? -Infinity) ||
      order.get(a.id)! - order.get(b.id)!,
  );
  return ranked[0] ?? null;
}
