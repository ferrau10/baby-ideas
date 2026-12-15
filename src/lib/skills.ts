export type Skill = {
  /** The skill's short name in the database (its slug), e.g. "crawls". */
  id: string;
  label: string;
  /** Used in a sentence, e.g. "We hid earlier skills, like rolling over". */
  plain: string;
  /** Typical age in months. */
  from: number;
  /** Later skills only appear once one of these has been tapped. */
  suggestedBy: string[];
  /** Earlier skills hidden once this one is tapped. */
  replaces: string[];
};

/** A row of the skills table (or of supabase/seed/skills.json). */
export type SkillRow = {
  slug: string;
  label: string;
  plain: string;
  from_month: number;
  sort_order: number;
  replaces: string[] | null;
  suggested_by: string[] | null;
};

export function rowToSkill(row: SkillRow): Skill {
  return {
    id: row.slug,
    label: row.label,
    plain: row.plain,
    from: row.from_month,
    suggestedBy: row.suggested_by ?? [],
    replaces: row.replaces ?? [],
  };
}

export type SkillView = {
  /** Skills common around the baby's age. */
  main: Skill[];
  /** Later skills suggested by what was tapped. */
  later: Skill[];
  /** The tapped skill that led to the suggestions. */
  suggestedBecause: Skill | undefined;
  /** Earlier skills hidden because a later one was tapped. */
  hidden: Skill[];
};

const MAX_MAIN = 8;

/**
 * Which skills to show for a baby of this age, given the skills tapped so far.
 * Tapped skills always stay visible; skills a tapped skill replaces are hidden.
 */
export function skillView(all: Skill[], ageMonths: number, tappedIds: string[]): SkillView {
  const tapped = new Set(tappedIds);
  const hiddenIds = new Set(all.filter((s) => tapped.has(s.id)).flatMap((s) => s.replaces));
  const isHidden = (s: Skill) => hiddenIds.has(s.id) && !tapped.has(s.id);

  const main = all
    .filter((s) => s.suggestedBy.length === 0 && s.from <= ageMonths && !isHidden(s))
    .sort((a, b) => b.from - a.from)
    .slice(0, MAX_MAIN)
    .sort((a, b) => a.from - b.from);

  const mainIds = new Set(main.map((s) => s.id));
  const later = all
    .filter(
      (s) =>
        !mainIds.has(s.id) &&
        !isHidden(s) &&
        (tapped.has(s.id) || s.suggestedBy.some((id) => tapped.has(id))),
    )
    .sort((a, b) => a.from - b.from);

  const suggestedId = tappedIds.find((id) => later.some((s) => s.suggestedBy.includes(id)));
  const suggestedBecause = all.find((s) => s.id === suggestedId);

  return { main, later, suggestedBecause, hidden: all.filter((s) => isHidden(s) && s.from <= ageMonths) };
}

export function toggleSkill(tappedIds: string[], id: string): string[] {
  return tappedIds.includes(id) ? tappedIds.filter((t) => t !== id) : [...tappedIds, id];
}

/**
 * The skills the baby is into now, in the order they were tapped: tapped skills, minus any that a later
 * tapped skill replaces (crawls, once walks is tapped).
 */
export function currentSkills(all: Skill[], tappedIds: string[]): Skill[] {
  const replaced = new Set(all.filter((s) => tappedIds.includes(s.id)).flatMap((s) => s.replaces));
  return tappedIds
    .filter((id) => !replaced.has(id))
    .map((id) => all.find((s) => s.id === id))
    .filter((s): s is Skill => s !== undefined);
}
