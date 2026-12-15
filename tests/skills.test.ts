import { describe, expect, it } from "vitest";
import { skills } from "@/lib/sample-data";
import { skillView, toggleSkill } from "@/lib/skills";
import { fill } from "@/lib/text";

const ids = (list: { id: string }[]) => list.map((s) => s.id);

describe("skillView (sample rules)", () => {
  it("shows skills common around the age and no later ones at first", () => {
    const v = skillView(skills, 9, []);
    expect(ids(v.main)).toContain("sits-alone");
    expect(ids(v.main)).not.toContain("walks");
    expect(v.later).toEqual([]);
    expect(v.main.length).toBeLessThanOrEqual(8);
  });

  it("suggests later skills after a tap and says why", () => {
    const v = skillView(skills, 9, ["pulls-up"]);
    expect(ids(v.later)).toContain("cruises");
    expect(v.suggestedBecause?.id).toBe("pulls-up");
  });

  it("hides earlier skills the baby has moved past", () => {
    const v = skillView(skills, 9, ["crawls"]);
    expect(ids(v.main)).not.toContain("rolls-over");
    expect(ids(v.hidden)).toContain("rolls-over");
  });

  it("keeps tapped skills visible", () => {
    const v = skillView(skills, 12, ["walks", "crawls"]);
    expect(ids([...v.main, ...v.later])).toContain("crawls");
  });
});

describe("helpers", () => {
  it("toggles a skill on and off", () => {
    expect(toggleSkill([], "crawls")).toEqual(["crawls"]);
    expect(toggleSkill(["crawls"], "crawls")).toEqual([]);
  });

  it("puts the baby's name into text", () => {
    expect(fill("Sit {name} down. {name} smiles.", "Emil")).toBe("Sit Emil down. Emil smiles.");
  });
});
