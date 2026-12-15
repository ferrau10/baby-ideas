export type Skill = {
  id: string;
  label: string;
  /** Short phrase used in sentences, e.g. "Emil sits alone". */
  doing: string;
  /** Months (from, to) when many babies do this. Used to show age-fitting skills first. */
  window: [number, number];
  /** Later skills worth asking about after this one is tapped. */
  next?: string[];
  /** Earlier skills that are hidden once this one is tapped. */
  hides?: string[];
};

export const SKILLS: Skill[] = [
  { id: "rolls-over", label: "Rolls over", doing: "rolls over", window: [6, 8], next: ["sits-alone"] },
  { id: "sits-with-support", label: "Sits with support", doing: "sits with a little help", window: [6, 7], next: ["sits-alone"] },
  { id: "sits-alone", label: "Sits alone", doing: "sits alone", window: [6, 10], next: ["crawls", "reaches-and-grabs"], hides: ["rolls-over", "sits-with-support"] },
  { id: "reaches-and-grabs", label: "Reaches and grabs", doing: "reaches and grabs", window: [6, 9], next: ["passes-hand-to-hand"] },
  { id: "passes-hand-to-hand", label: "Passes hand to hand", doing: "passes things from hand to hand", window: [6, 10], next: ["drops-things"] },
  { id: "bangs-things", label: "Bangs things", doing: "bangs things", window: [6, 11], next: ["drops-things"] },
  { id: "babbles", label: "Babbles", doing: "babbles", window: [6, 12], next: ["waves-bye-bye"] },
  { id: "drops-things", label: "Drops things to watch", doing: "drops things to watch them fall", window: [7, 11], next: ["looks-for-hidden-toys"] },
  { id: "crawls", label: "Crawls", doing: "crawls", window: [7, 11], next: ["pulls-to-stand"], hides: ["rolls-over"] },
  { id: "peekaboo", label: "Plays peekaboo", doing: "plays peekaboo", window: [7, 12], next: ["waves-bye-bye"] },
  { id: "pulls-to-stand", label: "Pulls up to stand", doing: "pulls up to stand", window: [8, 12], next: ["cruises", "stands-alone", "waves-bye-bye"], hides: ["sits-with-support"] },
  { id: "looks-for-hidden-toys", label: "Looks for hidden toys", doing: "looks for hidden toys", window: [8, 12] },
  { id: "cruises", label: "Cruises along furniture", doing: "cruises along furniture", window: [9, 12], next: ["stands-alone", "walks"], hides: ["rolls-over"] },
  { id: "stands-alone", label: "Stands alone for a moment", doing: "stands alone for a moment", window: [10, 12], next: ["walks"] },
  { id: "waves-bye-bye", label: "Waves bye-bye", doing: "waves bye-bye", window: [9, 12] },
  { id: "walks", label: "Takes first steps", doing: "takes first steps", window: [11, 12], hides: ["crawls", "cruises", "pulls-to-stand", "stands-alone", "rolls-over", "sits-with-support"] },
];

const BY_ID = new Map(SKILLS.map((s) => [s.id, s]));

export function skillById(id: string): Skill | undefined {
  return BY_ID.get(id);
}

/** How far a skill's usual months are from this age. 0 means the age is inside the window. */
function distance(skill: Skill, ageMonths: number): number {
  const [from, to] = skill.window;
  if (ageMonths < from) return from - ageMonths;
  if (ageMonths > to) return ageMonths - to;
  return 0;
}

/** Earlier skills hidden because a later one was tapped. Tapped skills are never hidden. */
export function hiddenSkillIds(selected: string[]): Set<string> {
  const hidden = new Set<string>();
  for (const id of selected) {
    for (const h of skillById(id)?.hides ?? []) hidden.add(h);
  }
  for (const id of selected) hidden.delete(id);
  return hidden;
}

export type SkillChoices = {
  /** The main list, for this age. */
  main: Skill[];
  /** Later skills picked from what was tapped. */
  suggested: Skill[];
  /** The tapped skill the suggestions came from. */
  suggestedBecause: Skill | null;
  /** A hidden skill to mention, if any. */
  hiddenExample: Skill | null;
};

const MAIN_COUNT = 6;
const SUGGESTED_COUNT = 3;

export function chooseSkills(ageMonths: number, selected: string[]): SkillChoices {
  const hidden = hiddenSkillIds(selected);
  const pickedSet = new Set(selected);

  const main = SKILLS.filter((s) => !hidden.has(s.id) && distance(s, ageMonths) === 0)
    .sort((a, b) => a.window[0] + a.window[1] - (b.window[0] + b.window[1]) || a.window[0] - b.window[0])
    .slice(0, MAIN_COUNT);
  // Keep tapped skills on screen even if they would not fit the age list.
  for (const id of selected) {
    const s = skillById(id);
    if (s && !main.includes(s) && distance(s, ageMonths) === 0) main.push(s);
  }
  const mainIds = new Set(main.map((s) => s.id));

  const suggested: Skill[] = [];
  let suggestedBecause: Skill | null = null;
  for (const id of [...selected].reverse()) {
    const from = skillById(id);
    if (!from) continue;
    const found = (from.next ?? [])
      .map(skillById)
      .filter((s): s is Skill => !!s && !mainIds.has(s.id) && !hidden.has(s.id) && !suggested.includes(s));
    if (found.length > 0) {
      suggestedBecause ??= from;
      suggested.push(...found);
    }
    if (suggested.length >= SUGGESTED_COUNT) break;
  }
  const shownSuggested = suggested.slice(0, SUGGESTED_COUNT);
  // Tapped suggestions stay visible.
  for (const id of selected) {
    const s = skillById(id);
    if (s && !mainIds.has(id) && !shownSuggested.includes(s) && !main.includes(s)) shownSuggested.push(s);
  }

  const hiddenExample =
    [...hidden].map(skillById).find((s): s is Skill => !!s && distance(s, ageMonths) === 0 && !pickedSet.has(s.id)) ?? null;

  return { main, suggested: shownSuggested, suggestedBecause: shownSuggested.length ? suggestedBecause : null, hiddenExample };
}
