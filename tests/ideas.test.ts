import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import seed from "../supabase/seed/ideas.json";
import { RECENT_DAYS, effectiveSkills, pickIdea, rowToIdea, similarity, type Idea, type IdeaRow, type PickInput } from "../src/lib/ideas";
import { ideas as demoIdeas, skills } from "../src/lib/sample-data";
import { loadApprovedIdea, loadApprovedIdeas, pickAndRecord } from "../src/lib/ideas-db";
import { fakeDb } from "./fake-db";

const NOW = new Date("2026-12-15T12:00:00Z");
const daysAgo = (d: number) => new Date(NOW.getTime() - d * 86400000).toISOString();

function idea(id: string, extra: Partial<Idea> = {}): Idea {
  return {
    id,
    title: id,
    time: "5 minutes",
    objectsTitle: "Grab",
    objects: [],
    steps: [],
    why: "",
    workingOn: "",
    nextTry: "",
    minAgeMonths: 6,
    maxAgeMonths: 12,
    requiredSkills: [],
    ...extra,
  };
}

function pick(ideas: Idea[], extra: Partial<PickInput> = {}): string | undefined {
  return pickIdea({ ideas, ageMonths: 9, skills, tappedSkillIds: [], shown: [], feedback: [], now: NOW, ...extra })?.id;
}

describe("age window", () => {
  it("only picks ideas whose window includes the baby's age", () => {
    const list = [idea("young", { minAgeMonths: 4, maxAgeMonths: 6 }), idea("old", { minAgeMonths: 11, maxAgeMonths: 14 }), idea("fits", { minAgeMonths: 8, maxAgeMonths: 10 })];
    expect(pick(list, { ageMonths: 9 })).toBe("fits");
    expect(pick(list, { ageMonths: 6 })).toBe("young");
    expect(pick(list, { ageMonths: 12 })).toBe("old");
    expect(pick(list, { ageMonths: 3 })).toBeUndefined();
  });
});

describe("required skills", () => {
  const sitting = idea("sitting", { requiredSkills: ["sits-alone"] });
  const crawling = idea("crawling", { requiredSkills: ["crawls"] });
  const both = idea("both", { requiredSkills: ["sits-alone", "bangs"] });

  it("needs every required skill to be tapped", () => {
    expect(pick([both], { tappedSkillIds: ["sits-alone"] })).toBeUndefined();
    expect(pick([both], { tappedSkillIds: ["sits-alone", "bangs"] })).toBe("both");
  });

  it("skips ideas that need skills the baby does not have yet", () => {
    expect(pick([crawling, sitting], { tappedSkillIds: ["sits-alone"] })).toBe("sitting");
  });

  it("counts earlier skills that a later tapped skill replaces (walks covers crawls)", () => {
    expect(pick([crawling], { tappedSkillIds: ["walks"] })).toBe("crawling");
    expect(effectiveSkills(skills, ["walks"]).has("crawls")).toBe(true);
    expect(effectiveSkills(skills, ["bangs"]).has("crawls")).toBe(false);
  });

  it("allows ideas that need nothing", () => {
    expect(pick([idea("easy")])).toBe("easy");
  });
});

describe("not shown recently", () => {
  const list = [idea("a"), idea("b")];

  it("skips an idea shown inside the recent window", () => {
    expect(pick(list, { shown: [{ ideaId: "a", at: daysAgo(1) }] })).toBe("b");
  });

  it("allows an idea shown longer ago than the window", () => {
    expect(pick(list, { shown: [{ ideaId: "a", at: daysAgo(RECENT_DAYS + 1) }] })).toBe("b"); // never shown ranks first
    expect(pick([idea("a")], { shown: [{ ideaId: "a", at: daysAgo(RECENT_DAYS + 1) }] })).toBe("a");
  });

  it("falls back to the one shown longest ago when everything was shown recently", () => {
    const shown = [
      { ideaId: "a", at: daysAgo(1) },
      { ideaId: "b", at: daysAgo(3) },
    ];
    expect(pick(list, { shown })).toBe("b");
  });

  it("uses the newest time when an idea was shown more than once", () => {
    const shown = [
      { ideaId: "a", at: daysAgo(30) },
      { ideaId: "a", at: daysAgo(1) },
    ];
    expect(pick(list, { shown })).toBe("b");
  });
});

describe("not marked didn't work", () => {
  it("never picks an idea marked didn't work, even if nothing else is left", () => {
    expect(pick([idea("a"), idea("b")], { feedback: [{ ideaId: "a", outcome: "didnt_work" }] })).toBe("b");
    expect(pick([idea("a")], { feedback: [{ ideaId: "a", outcome: "didnt_work" }] })).toBeUndefined();
  });

  it("does not skip an idea that worked", () => {
    expect(pick([idea("a")], { feedback: [{ ideaId: "a", outcome: "worked" }] })).toBe("a");
  });

  it("never picks an idea in avoid (the one on screen)", () => {
    expect(pick([idea("a"), idea("b")], { avoid: ["a"] })).toBe("b");
    expect(pick([idea("a")], { avoid: ["a"] })).toBeUndefined();
  });
});

describe("prefer similar to worked", () => {
  const worked = idea("worked", { objects: ["1 pot", "1 wooden spoon"], requiredSkills: ["bangs"] });
  const alike = idea("alike", { objects: ["A pot", "a lid"], requiredSkills: ["bangs"] });
  const other = idea("other", { objects: ["1 tea towel"] });

  it("measures shared skills and objects", () => {
    expect(similarity(alike, worked)).toBe(2);
    expect(similarity(other, worked)).toBe(0);
  });

  it("puts ideas like the one that worked first", () => {
    const feedback = [{ ideaId: "worked", outcome: "worked" as const }];
    const shown = [{ ideaId: "worked", at: daysAgo(1) }];
    expect(pick([worked, other, alike], { tappedSkillIds: ["bangs"], feedback, shown })).toBe("alike");
  });

  it("does not let the worked idea count as similar to itself", () => {
    const feedback = [{ ideaId: "worked", outcome: "worked" as const }];
    expect(pick([other, worked], { tappedSkillIds: ["bangs"], feedback })).toBe("worked"); // fits more skills, but not boosted
  });

  it("without any worked idea, prefers ideas that fit more of what the baby does", () => {
    expect(pick([other, alike], { tappedSkillIds: ["bangs"] })).toBe("alike");
  });
});

describe("the ideas data", () => {
  const rows = seed as IdeaRow[];
  const sql = readFileSync("supabase/seed/ideas.sql", "utf8");

  it("turns rows into ideas, ignoring broken steps", () => {
    const idea = rowToIdea({ ...rows[0], steps: [{ text: "Do it", image: "/x.svg", alt: "x" }, 7, { image: "y" }] });
    expect(idea.id).toBe(rows[0].slug);
    expect(idea.steps).toEqual([{ text: "Do it", image: "/x.svg", alt: "x" }]);
    expect(rowToIdea({ ...rows[0], steps: null, toy_tip: null }).toyTip).toBeUndefined();
  });

  it("loads the seed as draft only, and never changes status on re-run", () => {
    expect(rows.every((r) => (r as IdeaRow & { status: string }).status === "draft")).toBe(true);
    expect(sql).not.toMatch(/status = excluded/);
    expect(sql).not.toContain("'approved')");
  });

  it("gives every demo idea steps and the second one a toy tip", () => {
    expect(demoIdeas.length).toBeGreaterThanOrEqual(2);
    expect(demoIdeas.every((i) => i.steps.length > 0)).toBe(true);
    expect(demoIdeas[1].toyTip).toBeTruthy();
  });
});

describe("ideas from the database", () => {
  const row = { ...(seed as IdeaRow[])[1] }; // needs no skills

  it("asks only for approved ideas", async () => {
    const { db, calls } = fakeDb({ ideas: () => ({ data: [row], error: null }) });
    expect((await loadApprovedIdeas(db)).map((i) => i.id)).toEqual([row.slug]);
    expect(calls.some((c) => c.includes('eq:["status","approved"]'))).toBe(true);
    const one = fakeDb({ ideas: () => ({ data: row, error: null }) });
    expect((await loadApprovedIdea(one.db, row.slug))?.id).toBe(row.slug);
    expect(one.calls.some((c) => c.includes('eq:["status","approved"]'))).toBe(true);
  });

  it("picks and records what was shown", async () => {
    const { db, calls } = fakeDb({
      ideas: (op) => (op.startsWith("select:[\"id\"]") ? { data: { id: "idea-uuid" }, error: null } : { data: [row], error: null }),
      skills: () => ({ data: [], error: null }),
      baby_skills: () => ({ data: [], error: null }),
      idea_shown: () => ({ data: [], error: null }),
      idea_feedback: () => ({ data: [], error: null }),
    });
    const picked = await pickAndRecord(db, { id: "fam-1", ageMonths: 9 }, [], NOW);
    expect(picked?.id).toBe(row.slug);
    expect(calls.some((c) => c.startsWith("idea_shown.insert") && c.includes("fam-1") && c.includes("idea-uuid"))).toBe(true);
  });

  it("records nothing when no idea fits", async () => {
    const { db, calls } = fakeDb({
      ideas: () => ({ data: [], error: null }),
      skills: () => ({ data: [], error: null }),
      baby_skills: () => ({ data: [], error: null }),
      idea_shown: () => ({ data: [], error: null }),
      idea_feedback: () => ({ data: [], error: null }),
    });
    expect(await pickAndRecord(db, { id: "fam-1", ageMonths: 9 }, [], NOW)).toBeNull();
    expect(calls.some((c) => c.startsWith("idea_shown.insert"))).toBe(false);
  });
});
