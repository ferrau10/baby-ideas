// Built-in sample content so the whole flow can be clicked end to end.
// Used only when the database is not connected ("Demo: not connected yet").

import seedSkills from "../../supabase/seed/skills.json";
import seedIdeas from "../../supabase/seed/ideas.json";
import { rowToIdea, type Idea, type IdeaRow } from "./ideas";
import { rowToSkill, type Skill, type SkillRow } from "./skills";

// Demo skills: the same list as supabase/seed/skills.json, used only when the database is not connected.
export const skills: Skill[] = (seedSkills as SkillRow[]).map(rowToSkill);

// Demo ideas: the same list as supabase/seed/ideas.json, used only when the database is not connected.
export const ideas: Idea[] = (seedIdeas as IdeaRow[]).map(rowToIdea);

export function findIdea(id: string): Idea | undefined {
  return ideas.find((i) => i.id === id);
}
