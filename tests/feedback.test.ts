import { describe, expect, it } from "vitest";
import { isOutcome, loadLastFeedback, saveFeedback } from "../src/lib/feedback-db";
import { ideas, skills } from "../src/lib/sample-data";
import { newestSkills, workingOnNote } from "../src/lib/working-on";
import { fakeDb } from "./fake-db";

const NOW = new Date("2026-12-15T12:00:00Z");

describe("saving worked / didn't work", () => {
  it("only accepts the two answers", () => {
    expect(isOutcome("worked")).toBe(true);
    expect(isOutcome("didnt_work")).toBe(true);
    expect(isOutcome("didnt")).toBe(false);
    expect(isOutcome(undefined)).toBe(false);
  });

  it("saves one answer per family and idea, replacing the old one", async () => {
    const { db, calls } = fakeDb({ ideas: () => ({ data: { id: "idea-uuid" }, error: null }), idea_feedback: () => ({ error: null }) });
    expect(await saveFeedback(db, "fam-1", "towel-treasure", "worked", NOW)).toBe(true);
    const upsert = calls.find((c) => c.startsWith("idea_feedback.upsert"));
    expect(upsert).toContain("fam-1");
    expect(upsert).toContain("idea-uuid");
    expect(upsert).toContain('"outcome":"worked"');
    expect(upsert).toContain("family_id,idea_id");
    expect(calls.some((c) => c.includes('eq:["status","approved"]'))).toBe(true);
  });

  it("writes nothing for an unknown idea", async () => {
    const { db, calls } = fakeDb({ ideas: () => ({ data: null, error: null }) });
    expect(await saveFeedback(db, "fam-1", "nope", "didnt_work", NOW)).toBe(false);
    expect(calls.some((c) => c.startsWith("idea_feedback"))).toBe(false);
  });

  it("fails when the database fails", async () => {
    const { db } = fakeDb({ ideas: () => ({ data: { id: "x" }, error: null }), idea_feedback: () => ({ error: { code: "x" } }) });
    await expect(saveFeedback(db, "fam-1", "a", "worked", NOW)).rejects.toThrow();
  });

  it("finds the newest answer for Home", async () => {
    const row = { outcome: "worked", created_at: "2026-12-14T16:10:00Z", ideas: { slug: "pots", title: "Pots and spoon band" } };
    const { db, calls } = fakeDb({ idea_feedback: () => ({ data: [row], error: null }) });
    expect(await loadLastFeedback(db, "fam-1")).toEqual({
      ideaId: "pots",
      title: "Pots and spoon band",
      outcome: "worked",
      at: "2026-12-14T16:10:00Z",
    });
    expect(calls.some((c) => c.includes('order:["created_at",{"ascending":false}]'))).toBe(true);
    const none = fakeDb({ idea_feedback: () => ({ data: [], error: null }) });
    expect(await loadLastFeedback(none.db, "fam-1")).toBeNull();
  });
});

describe("what the baby is working on", () => {
  it("is drawn from the newest tapped skills, newest first", () => {
    expect(newestSkills(skills, ["sits-alone", "bangs", "babbles"]).map((s) => s.id)).toEqual(["babbles", "bangs"]);
  });

  it("leaves out a tapped skill that a later tapped skill replaces (walks covers crawls)", () => {
    expect(newestSkills(skills, ["crawls", "cruises", "walks"]).map((s) => s.id)).toEqual(["walks"]);
    expect(newestSkills(skills, ["walks", "crawls"]).map((s) => s.id)).toEqual(["walks"]);
  });

  it("writes a short note with the baby's name", () => {
    const note = workingOnNote("Emil", skills, ["sits-alone", "bangs", "babbles"]);
    expect(note).toContain("Emil");
    expect(note).toContain("babbling and banging things");
    expect(note).not.toContain("sitting alone");
  });

  it("has no note when nothing is tapped, and handles one skill", () => {
    expect(workingOnNote("Emil", skills, [])).toBeNull();
    expect(workingOnNote("Emil", skills, ["crawls"])).toContain("into crawling.");
  });

  it("stays gentle: no scores, no comparing, no medical words", () => {
    const words = /behind|ahead|delay|late\b|normal|average|should|other babies|milestone|diagnos|concern|doctor|worry|score:|\d+\s*%/i;
    const notes = [workingOnNote("Emil", skills, skills.map((s) => s.id)), workingOnNote("Emil", skills, ["bangs"])];
    for (const n of notes) {
      expect(n).toMatch(/nothing to score/);
      expect(n).not.toMatch(words);
    }
    for (const i of ideas) expect(i.workingOn).not.toMatch(words);
  });
});
