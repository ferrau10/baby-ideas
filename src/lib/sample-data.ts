// Built-in sample content so the whole flow can be clicked end to end.
// Skills now come from the database (milestone 5); ideas follow in milestones 6 and 9.

import seedSkills from "../../supabase/seed/skills.json";
import { rowToSkill, type Skill, type SkillRow } from "./skills";

// Demo skills: the same list as supabase/seed/skills.json, used only when the database is not connected.
export const skills: Skill[] = (seedSkills as SkillRow[]).map(rowToSkill);

export type IdeaStep = { text: string; image: string; alt: string };

export type Idea = {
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
};

export const ideas: Idea[] = [
  {
    id: "pots-and-spoon-band",
    title: "Pots and spoon band",
    time: "5 minutes · no setup",
    objectsTitle: "Grab from the kitchen",
    objects: ["1 pot or plastic bowl", "1 wooden spoon", "1 lid"],
    steps: [
      {
        text: "Sit {name} on the floor with the pot in front.",
        image: "/illustrations/pots-1.svg",
        alt: "Drawing: a baby sits on the floor with a pot in front",
      },
      {
        text: "Bang the pot slowly twice, then hand over the spoon.",
        image: "/illustrations/pots-2.svg",
        alt: "Drawing: you bang the pot slowly twice with the spoon while the baby watches",
      },
      {
        text: "Wait. Copy whatever sound {name} makes.",
        image: "/illustrations/pots-3.svg",
        alt: "Drawing: the baby bangs the pot with the spoon and you copy the sound",
      },
    ],
    why: "{name} sits alone and bangs, so this is a good time to learn that actions make sounds. Stay close while {name} plays.",
    workingOn:
      "Banging and dropping things to see what happens. This is how babies learn that their actions cause sounds. Every baby gets there in their own order, so there is nothing to score.",
    nextTry: "Two things that make different sounds, such as a pot and a cardboard box.",
  },
  {
    id: "towel-treasure",
    title: "Towel treasure",
    time: "3 minutes · no setup",
    objectsTitle: "Grab from the house",
    objects: ["1 tea towel", "A favourite soft toy or a clean sock"],
    steps: [
      {
        text: "Show {name} the toy, then cover it half way with the towel.",
        image: "/illustrations/towel-1.svg",
        alt: "Drawing: a soft toy half covered by a tea towel",
      },
      {
        text: "Let {name} pull the towel off and find it.",
        image: "/illustrations/towel-2.svg",
        alt: "Drawing: the baby pulls the towel off the toy",
      },
      {
        text: "Cover it fully once {name} gets it. Cheer when the toy is found.",
        image: "/illustrations/towel-3.svg",
        alt: "Drawing: the toy is fully hidden under the towel and the baby wonders where it is",
      },
    ],
    why: "Finding a hidden toy helps {name} learn that things are still there when out of sight. Stay close while {name} plays.",
    toyTip: "Stacking cups. {name} could bang them, grab them and drop them.",
    workingOn:
      "Finding things that are hidden. This is how babies learn that things still exist when they cannot see them. Every baby gets there in their own order, so there is nothing to score.",
    nextTry: "Hide the toy under one of two towels and see which one {name} lifts.",
  },
];

export function findIdea(id: string): Idea | undefined {
  return ideas.find((i) => i.id === id);
}
