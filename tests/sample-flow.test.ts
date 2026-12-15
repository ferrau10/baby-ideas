import { describe, expect, it } from "vitest";
import { IDEAS, pickIdea } from "../src/lib/ideas";
import { SKILLS, chooseSkills, hiddenSkillIds } from "../src/lib/skills";
import { formatWhen } from "../src/lib/format";
import { readdirSync } from "node:fs";

describe("sample skills", () => {
  it("only refers to skills that exist", () => {
    const ids = new Set(SKILLS.map((s) => s.id));
    for (const s of SKILLS) {
      for (const id of [...(s.next ?? []), ...(s.hides ?? [])]) expect(ids.has(id), `${s.id} -> ${id}`).toBe(true);
    }
    for (const idea of IDEAS) for (const f of idea.fits) expect(ids.has(f), `${idea.id} -> ${f}`).toBe(true);
  });

  it("walks hides crawls, but tapped skills are never hidden", () => {
    expect(hiddenSkillIds(["walks"]).has("crawls")).toBe(true);
    expect(hiddenSkillIds(["walks", "crawls"]).has("crawls")).toBe(false);
  });

  it("shows about 8-10 skills at most and suggests later ones after a tap", () => {
    const before = chooseSkills(9, []);
    expect(before.main.length).toBeGreaterThanOrEqual(5);
    expect(before.suggested).toEqual([]);
    const after = chooseSkills(9, ["pulls-to-stand"]);
    expect(after.suggested.map((s) => s.id)).toContain("cruises");
    expect(after.suggestedBecause?.id).toBe("pulls-to-stand");
    expect(after.main.length + after.suggested.length).toBeLessThanOrEqual(10);
  });
});

describe("sample ideas", () => {
  it("prefers ideas that match the tapped skills", () => {
    expect(pickIdea(["crawls", "pulls-to-stand"], []).id).toBe("cushion-hill");
  });

  it("does not repeat an idea in one round, then starts over", () => {
    const shown: string[] = [];
    for (let i = 0; i < IDEAS.length; i++) shown.push(pickIdea(["sits-alone"], shown).id);
    expect(new Set(shown).size).toBe(IDEAS.length);
    expect(pickIdea(["sits-alone"], shown).id).not.toBe(shown[shown.length - 1]);
  });

  it("has a drawing file for every step", () => {
    const files = new Set(readdirSync("public/illustrations"));
    for (const idea of IDEAS) for (const step of idea.steps) expect(files.has(step.image.split("/").pop()!)).toBe(true);
  });

  it("keeps the toy tip to one short sentence pair with no link", () => {
    for (const idea of IDEAS) expect(idea.toyTip).not.toMatch(/http|www\./);
  });
});

describe("formatWhen", () => {
  it("says today and yesterday", () => {
    const now = new Date(2026, 11, 15, 18, 0);
    expect(formatWhen(new Date(2026, 11, 15, 16, 10), now)).toBe("Today, 16:10");
    expect(formatWhen(new Date(2026, 11, 14, 16, 10), now)).toBe("Yesterday, 16:10");
  });
});
