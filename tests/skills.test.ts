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

describe("hide and suggest rules", () => {
  it("walks hides crawls, and the other earlier skills it replaces", () => {
    const v = skillView(skills, 12, ["walks"]);
    const shown = ids([...v.main, ...v.later]);
    expect(shown).toContain("walks");
    expect(shown).not.toContain("crawls");
    expect(shown).not.toContain("pulls-up");
    expect(shown).not.toContain("rolls-over");
    expect(ids(v.hidden)).toContain("crawls");
  });

  it("does not hide crawls until a later skill is tapped", () => {
    expect(ids(skillView(skills, 12, ["sits-alone"]).main)).toContain("crawls");
    expect(ids(skillView(skills, 12, ["cruises"]).hidden)).not.toContain("crawls");
  });

  it("keeps a skill visible if the parent tapped it, even when a later one hides it", () => {
    const v = skillView(skills, 12, ["crawls", "walks"]);
    expect(ids([...v.main, ...v.later])).toContain("crawls");
    expect(ids(v.hidden)).not.toContain("crawls");
  });

  it("only offers a later skill once something that leads to it is tapped", () => {
    expect(ids(skillView(skills, 12, []).later)).toEqual([]);
    expect(ids(skillView(skills, 12, ["bangs"]).later)).not.toContain("walks");
    expect(ids(skillView(skills, 12, ["cruises"]).later)).toContain("walks");
  });

  it("does not offer skills too early for the age", () => {
    const v = skillView(skills, 6, []);
    expect(ids(v.main)).not.toContain("crawls");
    expect(ids(v.main)).not.toContain("pulls-up");
  });

  it("shows at most 8 skills at a time, and never a later skill before it is suggested", () => {
    const v = skillView(skills, 12, []);
    expect(v.main.length).toBeLessThanOrEqual(8);
    expect(ids(v.main)).not.toContain("walks");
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
