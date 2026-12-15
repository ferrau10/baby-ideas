import type { Skill } from "./sample-data";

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
