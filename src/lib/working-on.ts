import type { Skill } from "./skills";

/** How many of the newest skills the note talks about. */
const MAX_SKILLS = 2;

/** "a", "a and b" */
function join(items: string[]): string {
  return items.length <= 1 ? (items[0] ?? "") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

/**
 * The newest tapped skills, newest first. A tapped skill that a later tapped skill replaces
 * (crawls, once walks is tapped) is left out, because it is already covered by them.
 */
export function newestSkills(skills: Skill[], tappedIds: string[], max = MAX_SKILLS): Skill[] {
  const replaced = new Set(skills.filter((s) => tappedIds.includes(s.id)).flatMap((s) => s.replaces));
  return tappedIds
    .filter((id) => !replaced.has(id))
    .map((id) => skills.find((s) => s.id === id))
    .filter((s): s is Skill => s !== undefined)
    .reverse()
    .slice(0, max);
}

/**
 * A short, gentle note about what the baby is working on, from the newest skills.
 * Null when no skill has been tapped yet. No scores, no comparing.
 */
export function workingOnNote(name: string, skills: Skill[], tappedIds: string[]): string | null {
  const newest = newestSkills(skills, tappedIds);
  if (newest.length === 0) return null;
  return `Lately ${name} has been into ${join(newest.map((s) => s.plain))}. Every baby gets there in their own order, so there is nothing to score.`;
}
