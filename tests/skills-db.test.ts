import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import seed from "../supabase/seed/skills.json";
import { skills as demoSkills } from "../src/lib/sample-data";
import { rowToSkill, type SkillRow } from "../src/lib/skills";
import { loadSkills, loadTappedSkills, saveSkillTap } from "../src/lib/skills-db";

describe("rowToSkill", () => {
  it("turns a database row into a skill, using the slug as its id", () => {
    expect(
      rowToSkill({ slug: "walks", label: "Walks", plain: "walking", from_month: 11, sort_order: 1, replaces: ["crawls"], suggested_by: null }),
    ).toEqual({ id: "walks", label: "Walks", plain: "walking", from: 11, suggestedBy: [], replaces: ["crawls"] });
  });
});

describe("skills seed", () => {
  const rows = seed as SkillRow[];
  const sql = readFileSync("supabase/seed/skills.sql", "utf8");

  it("is the list the demo uses, and the SQL seed has every skill", () => {
    expect(demoSkills.map((s) => s.id)).toEqual(rows.map((r) => r.slug));
    for (const r of rows) expect(sql).toContain(`('${r.slug}', '${r.label}'`);
  });

  it("only points at skills that exist, and walks replaces crawls", () => {
    const slugs = new Set(rows.map((r) => r.slug));
    for (const r of rows) for (const s of [...(r.replaces ?? []), ...(r.suggested_by ?? [])]) expect(slugs.has(s)).toBe(true);
    expect(rows.find((r) => r.slug === "walks")?.replaces).toContain("crawls");
  });
});

// A tiny stand-in for the database client that records what was asked.
function fakeDb(handlers: Record<string, (op: string, args: unknown[]) => unknown>) {
  const calls: string[] = [];
  const db = {
    from(table: string) {
      const chain: Record<string, unknown> = {};
      const ops: string[] = [];
      const done = () => handlers[table]?.(ops.join("."), []) ?? { data: null, error: null };
      const proxy: unknown = new Proxy(chain, {
        get(_t, prop: string) {
          if (prop === "then") return (res: (v: unknown) => void) => res(done());
          return (...args: unknown[]) => {
            ops.push(prop + ":" + JSON.stringify(args));
            calls.push(table + "." + prop + ":" + JSON.stringify(args));
            if (prop === "maybeSingle") return Promise.resolve(done());
            return proxy;
          };
        },
      });
      return proxy;
    },
  };
  return { db: db as never, calls };
}

describe("skills from the database", () => {
  it("loads skills in order", async () => {
    const { db } = fakeDb({
      skills: () => ({
        data: [{ slug: "crawls", label: "Crawls", plain: "crawling", from_month: 7, sort_order: 70, replaces: [], suggested_by: [] }],
        error: null,
      }),
    });
    expect((await loadSkills(db)).map((s) => s.id)).toEqual(["crawls"]);
  });

  it("loads the tapped slugs for a family", async () => {
    const { db } = fakeDb({ baby_skills: () => ({ data: [{ skills: { slug: "crawls" } }, { skills: null }], error: null }) });
    expect(await loadTappedSkills(db, "fam-1")).toEqual(["crawls"]);
  });

  it("saves a tap to baby_skills and removes it on un-tap", async () => {
    const on = fakeDb({ skills: () => ({ data: { id: "skill-1" }, error: null }), baby_skills: () => ({ error: null }) });
    expect(await saveSkillTap(on.db, "fam-1", "crawls", true)).toBe(true);
    expect(on.calls.some((c) => c.startsWith("baby_skills.upsert") && c.includes("fam-1") && c.includes("skill-1"))).toBe(true);

    const off = fakeDb({ skills: () => ({ data: { id: "skill-1" }, error: null }), baby_skills: () => ({ error: null }) });
    expect(await saveSkillTap(off.db, "fam-1", "crawls", false)).toBe(true);
    expect(off.calls.some((c) => c.startsWith("baby_skills.delete"))).toBe(true);
  });

  it("says no for an unknown skill and writes nothing", async () => {
    const { db, calls } = fakeDb({ skills: () => ({ data: null, error: null }) });
    expect(await saveSkillTap(db, "fam-1", "flies", true)).toBe(false);
    expect(calls.some((c) => c.startsWith("baby_skills"))).toBe(false);
  });

  it("fails when the database fails", async () => {
    const { db } = fakeDb({ baby_skills: () => ({ data: null, error: { code: "x" } }) });
    await expect(loadTappedSkills(db, "fam-1")).rejects.toThrow();
  });
});
