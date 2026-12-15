import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";

const dir = "supabase/migrations";
const sql = readdirSync(dir)
  .filter((f) => f.endsWith(".sql"))
  .sort()
  .map((f) => readFileSync(`${dir}/${f}`, "utf8"))
  .join("\n");

const tables = ["families", "skills", "baby_skills", "ideas", "idea_feedback", "idea_shown"];

describe("database migrations", () => {
  it.each(tables)("creates %s with row level security on", (t) => {
    expect(sql).toMatch(new RegExp(`create table public\\.${t} \\(`));
    expect(sql).toMatch(new RegExp(`alter table public\\.${t} enable row level security`));
  });

  it("creates no other tables and has no policies", () => {
    const created = [...sql.matchAll(/create table public\.(\w+)/g)].map((m) => m[1]).sort();
    expect(created).toEqual([...tables].sort());
    expect(sql).not.toMatch(/create policy/i);
  });

  it("makes ideas draft unless approved", () => {
    expect(sql).toMatch(/status text not null default 'draft' check \(status in \('draft', 'approved'\)\)/);
  });
});
