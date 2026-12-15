export type IdeaStep = { text: string; image: string; alt: string };

export type Idea = {
  id: string;
  title: string;
  time: string;
  grabTitle: string;
  objects: string[];
  steps: IdeaStep[];
  /** Skills this idea suits. The more a baby has tapped, the better the match. */
  fits: string[];
  /** One sentence finishing "{name} is learning ...". */
  learning: string;
  /** One short sentence, shown as plain text on the second idea only. No link, no shop. */
  toyTip: string;
  /** Calm, no-score note for the Worked screen. */
  workingOn: string;
  nextTime: string;
};

const img = (name: string) => `/illustrations/${name}.svg`;

export const IDEAS: Idea[] = [
  {
    id: "pots-and-spoon-band",
    title: "Pots and spoon band",
    time: "5 minutes · no setup",
    grabTitle: "Grab from the kitchen",
    objects: ["1 pot or plastic bowl", "1 wooden spoon", "1 lid"],
    steps: [
      { text: "Sit {name} on the floor with the pot in front of them.", image: img("pots-1"), alt: "Drawing: the baby sits on the floor with a pot in front of them" },
      { text: "Bang the pot slowly twice, then hand over the spoon.", image: img("pots-2"), alt: "Drawing: you bang the pot slowly twice with the spoon while the baby watches" },
      { text: "Wait. Copy whatever sound they make.", image: img("pots-3"), alt: "Drawing: the baby bangs the pot with the spoon and you copy the sound" },
    ],
    fits: ["sits-alone", "bangs-things", "reaches-and-grabs", "passes-hand-to-hand"],
    learning: "that their actions make sounds.",
    toyTip: "A small hand drum. {name} could bang it with their hands and hear the sound change.",
    workingOn:
      "Banging and dropping things to see what happens. This is how babies learn that their actions cause sounds. Every baby gets there in their own order, so there is nothing to score.",
    nextTime: "Two things that make different sounds, such as a pot and a cardboard box.",
  },
  {
    id: "towel-treasure",
    title: "Towel treasure",
    time: "3 minutes · no setup",
    grabTitle: "Grab from the house",
    objects: ["1 tea towel", "A favourite soft toy or a clean sock"],
    steps: [
      { text: "Show {name} the toy, then cover it half way with the towel.", image: img("towel-1"), alt: "Drawing: a soft toy half covered by a tea towel" },
      { text: "Let them pull the towel off and find it.", image: img("towel-2"), alt: "Drawing: the baby pulls the towel off the toy" },
      { text: "Cover it fully once they get it. Cheer when they find it.", image: img("towel-3"), alt: "Drawing: the toy is fully hidden under the towel and the baby wonders where it is" },
    ],
    fits: ["looks-for-hidden-toys", "peekaboo", "drops-things", "sits-alone", "reaches-and-grabs"],
    learning: "that things are still there when they cannot see them.",
    toyTip: "Stacking cups. {name} could bang them, grab them and drop them.",
    workingOn:
      "Finding things that are out of sight. Babies slowly learn that things are still there when they are hidden. Every baby gets there in their own order, so there is nothing to score.",
    nextTime: "Hide the toy under one of two towels, side by side, and see where they look.",
  },
  {
    id: "roll-the-ball",
    title: "Roll the ball",
    time: "5 minutes · no setup",
    grabTitle: "Grab from the house",
    objects: ["1 soft ball, bigger than a fist"],
    steps: [
      { text: "Sit on the floor facing {name}, a little way apart, with the ball between you.", image: img("ball-1"), alt: "Drawing: you and the baby sit facing each other with a ball between you" },
      { text: "Roll the ball slowly towards them.", image: img("ball-2"), alt: "Drawing: the ball rolls slowly towards the baby" },
      { text: "Let them grab it. Cheer, then roll it back, or wait to see what they do.", image: img("ball-3"), alt: "Drawing: the baby holds the ball and you cheer" },
    ],
    fits: ["sits-alone", "reaches-and-grabs", "crawls", "passes-hand-to-hand"],
    learning: "to watch things move and to reach for them.",
    toyTip: "A big, light ball with a bell inside. {name} could chase it and shake it.",
    workingOn:
      "Watching things move and reaching for them. Every baby gets there in their own order, so there is nothing to score.",
    nextTime: "Roll the ball a little further, and see if they want to follow it.",
  },
  {
    id: "cushion-hill",
    title: "Cushion hill",
    time: "10 minutes · 2 minutes setup",
    grabTitle: "Grab from the sofa",
    objects: ["2 firm cushions", "1 favourite soft toy"],
    steps: [
      { text: "Stack two cushions on the floor to make a low hill, away from sharp corners.", image: img("cushions-1"), alt: "Drawing: two cushions stacked into a low hill" },
      { text: "Put the toy on the other side and call {name}'s name.", image: img("cushions-2"), alt: "Drawing: the baby crawls towards the cushion hill, with a toy on the other side" },
      { text: "Stay right beside them as they climb. Cheer when they reach the top.", image: img("cushions-3"), alt: "Drawing: the baby reaches the top of the cushion hill" },
    ],
    fits: ["crawls", "pulls-to-stand", "cruises"],
    learning: "to use their arms and legs together on a gentle climb.",
    toyTip: "A soft foam block set. {name} could crawl over them and push them.",
    workingOn:
      "Moving over and around things with their whole body. Every baby gets there in their own order, so there is nothing to score.",
    nextTime: "Make the hill a little longer, and put the toy a bit further away.",
  },
];

export function ideaById(id: string): Idea | undefined {
  return IDEAS.find((i) => i.id === id);
}

function matches(idea: Idea, selected: string[]): number {
  return idea.fits.filter((f) => selected.includes(f)).length;
}

/**
 * Sample picker for the built-in ideas: best match for the tapped skills first,
 * never one already shown in this round. When every idea has been shown, start over
 * with the one shown longest ago.
 */
export function pickIdea(selected: string[], shown: string[]): Idea {
  const unseen = IDEAS.filter((i) => !shown.includes(i.id));
  const pool = unseen.length > 0 ? unseen : IDEAS.filter((i) => i.id !== shown[shown.length - 1]);
  const ranked = [...pool].sort(
    (a, b) => matches(b, selected) - matches(a, selected) || shown.indexOf(a.id) - shown.indexOf(b.id),
  );
  return ranked[0];
}

export function fillName(text: string, name: string): string {
  return text.replaceAll("{name}", name);
}
