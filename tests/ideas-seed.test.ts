import { existsSync, readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import ideaRows from "../supabase/seed/ideas.json";
import skillRows from "../supabase/seed/skills.json";
import { effectiveSkills, rowToIdea, type IdeaRow } from "../src/lib/ideas";
import { skills } from "../src/lib/sample-data";

type SeedRow = IdeaRow & { status: string; illustration: string | null };
const rows = ideaRows as SeedRow[];
const skillSlugs = new Set(skillRows.map((s) => s.slug));
const sql = readFileSync("supabase/seed/ideas.sql", "utf8");

const textOf = (r: SeedRow) =>
  [r.title, r.time_label, r.objects_title, ...(r.objects ?? []), ...(r.steps as { text: string; alt: string }[]).flatMap((s) => [s.text, s.alt]), r.why, r.toy_tip ?? "", r.working_on, r.next_try].join("\n");

describe("the first ideas (seed)", () => {
  it("has 30 to 40 ideas with unique slugs", () => {
    expect(rows.length).toBeGreaterThanOrEqual(30);
    expect(rows.length).toBeLessThanOrEqual(40);
    expect(new Set(rows.map((r) => r.slug)).size).toBe(rows.length);
  });

  it("loads every idea as draft and never approves one", () => {
    expect(rows.every((r) => r.status === "draft")).toBe(true);
    expect(sql.match(/'draft'\)/g)?.length).toBe(rows.length);
    expect(sql).not.toMatch(/'approved'\s*\)\s*[,;]/);
    expect(sql).not.toMatch(/status = excluded/); // re-running never undoes an approval
    expect(sql).toContain("on conflict (slug) do update");
    for (const r of rows) expect(sql).toContain(`('${r.slug}', `);
  });

  it("is for 6 to 12 months, with sensible windows and real skills", () => {
    for (const r of rows) {
      expect(r.min_age_months, r.slug).toBeGreaterThanOrEqual(6);
      expect(r.max_age_months, r.slug).toBeLessThanOrEqual(12);
      expect(r.min_age_months, r.slug).toBeLessThanOrEqual(r.max_age_months);
      for (const s of r.required_skills ?? []) expect(skillSlugs.has(s), `${r.slug} needs ${s}`).toBe(true);
    }
  });

  it("has three steps, each with a drawing that exists and is a plain SVG", () => {
    const used: string[] = [];
    for (const r of rows) {
      const steps = r.steps as { text: string; image: string; alt: string }[];
      expect(steps.length, r.slug).toBe(3);
      for (const s of steps) {
        expect(s.text.length, r.slug).toBeGreaterThan(10);
        expect(s.alt.startsWith("Drawing: "), r.slug).toBe(true);
        expect(s.image).toMatch(/^\/illustrations\/[a-z0-9-]+\.svg$/);
        expect(existsSync("public" + s.image), s.image).toBe(true);
        const svg = readFileSync("public" + s.image, "utf8");
        expect(svg.startsWith("<svg "), s.image).toBe(true);
        expect(svg).toContain('viewBox="0 0 120 90"');
        expect(svg).not.toMatch(/<script|<image|<foreignObject|href=|onload=|https?:\/\/(?!www\.w3\.org)/i);
        used.push(s.image.replace("/illustrations/", ""));
      }
    }
    expect(new Set(used).size).toBe(used.length);
    expect(readdirSync("public/illustrations").sort()).toEqual([...used].sort());
  });

  it("keeps every idea safe and supervised", () => {
    const banned =
      /\b(plastic bags?|bags?|cords?|strings?|ropes?|balloons?|coins?|batter(y|ies)|marbles?|magnets?|knife|knives|scissors|hot|boiling|candles?|nuts|peanuts?|honey|popcorn|grapes|water|bath|pillows?|duvets?)\b/i;
    for (const r of rows) {
      expect(textOf(r), r.slug).not.toMatch(banned);
      expect(r.why, r.slug).toContain("Stay close while {name} plays.");
      expect(r.objects?.length, r.slug).toBeGreaterThan(0);
    }
  });

  it("uses gentle words: no comparing, no scores, no medical claims", () => {
    const words = /\b((falling|fall|fell|be|is|are|running) behind|ahead|delay(ed)?|late|normal|average|should|other babies|milestones?|diagnos\w*|concern\w*|doctor|worr(y|ied)|therapy|cure|improve|smarter|genius|advanced|\d+\s*%)\b/i;
    for (const r of rows) {
      expect(textOf(r), r.slug).not.toMatch(words);
      expect(r.working_on, r.slug).toMatch(/nothing to score\.$/);
    }
  });

  it("keeps the toy tip short, with no link, no brand and nothing to buy", () => {
    for (const r of rows) {
      if (!r.toy_tip) continue;
      expect(r.toy_tip.length, r.slug).toBeLessThanOrEqual(130);
      expect(r.toy_tip, r.slug).not.toMatch(/https?:|www\.|\.com|\bbuy|\bshop|\bstore|\bprice|\border\b|[£$€]|\bamazon|\bsale\b/i);
    }
  });

  it("puts the baby's name in with {name}, and never a he or she", () => {
    for (const r of rows) expect(textOf(r), r.slug).not.toMatch(/\b(he|she|his|her|him|boy|girl)\b/i);
  });
});

describe("how many ideas a baby can get", () => {
  const ideas = rows.map(rowToIdea);
  const fits = (age: number, tapped: string[]) => {
    const have = effectiveSkills(skills, tapped);
    return ideas.filter((i) => i.minAgeMonths <= age && age <= i.maxAgeMonths && i.requiredSkills.every((s) => have.has(s)));
  };

  it("has several ideas at every age even before any skill is tapped", () => {
    for (let age = 6; age <= 12; age++) expect(fits(age, []).length, `age ${age}`).toBeGreaterThanOrEqual(6);
  });

  it("has plenty once skills are tapped", () => {
    expect(fits(9, ["sits-alone", "bangs", "passes", "babbles", "crawls", "pulls-up"]).length).toBeGreaterThanOrEqual(20);
    expect(fits(7, ["sits-support"]).length).toBeGreaterThanOrEqual(10);
    expect(fits(12, ["walks", "sits-alone", "bangs"]).length).toBeGreaterThanOrEqual(10);
  });

  it("has something for every skill in the skills list", () => {
    const needed = new Set(ideas.flatMap((i) => i.requiredSkills));
    for (const s of ["sits-support", "sits-alone", "bangs", "passes", "babbles", "crawls", "pulls-up", "cruises", "waves", "stands-alone"]) {
      expect(needed.has(s), s).toBe(true);
    }
  });
});
