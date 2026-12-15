import { beforeEach, describe, expect, it, vi } from "vitest";

const cookieJar = new Map<string, string>();
const fakeClient: { current: unknown } = { current: null };
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (k: string) => (cookieJar.has(k) ? { value: cookieJar.get(k) } : undefined),
    set: (k: string, v: string) => void cookieJar.set(k, v),
  }),
}));
vi.mock("../src/lib/supabase-server", () => ({ getSupabase: () => fakeClient.current, supabaseConfigured: () => true }));

import { OWNER_COOKIE, currentOwnerSecret, restoreFromSecret } from "../src/lib/family";
import { hashSecret } from "../src/lib/secrets";
import { restorePath, sharePath } from "../src/lib/share";
import { findFamilyByShareSecret, loadShareView, rotateShareSecret } from "../src/lib/share-db";
import { currentSkills } from "../src/lib/skills";
import { ideas, skills } from "../src/lib/sample-data";
import { fakeDb } from "./fake-db";

const NOW = new Date("2026-12-15T12:00:00Z");
const family = { id: "fam-1", name: "Emil", birthDate: "2026-03-15" };

describe("links", () => {
  it("builds the partner and restore paths", () => {
    expect(sharePath("abc")).toBe("/j/abc");
    expect(restorePath("abc")).toBe("/restore#abc"); // after the #: never sent to a server
  });
});

describe("the partner link", () => {
  it("finds the family by share secret, and only by an exact, sensible secret", async () => {
    const { db, calls } = fakeDb({ families: () => ({ data: { id: "fam-1", baby_name: "Emil", birth_date: "2026-03-15" }, error: null }) });
    expect(await findFamilyByShareSecret(db, "s3cret")).toEqual(family);
    expect(calls.some((c) => c.includes('eq:["share_secret","s3cret"]'))).toBe(true);
    expect(await findFamilyByShareSecret(db, "")).toBeNull();
    expect(await findFamilyByShareSecret(db, "x".repeat(201))).toBeNull();
  });

  it("says nothing for an old or wrong link", async () => {
    const { db } = fakeDb({ families: () => ({ data: null, error: null }) });
    expect(await findFamilyByShareSecret(db, "old")).toBeNull();
  });

  it("makes a new long random secret and saves it for that family only", async () => {
    const { db, calls } = fakeDb({ families: () => ({ error: null }) });
    const a = await rotateShareSecret(db, "fam-1");
    const b = await rotateShareSecret(db, "fam-1");
    expect(a.length).toBeGreaterThanOrEqual(43);
    expect(a).not.toBe(b);
    expect(calls.some((c) => c.startsWith("families.update") && c.includes(a))).toBe(true);
    expect(calls.some((c) => c.includes('eq:["id","fam-1"]'))).toBe(true);
  });
});

function viewDb(opts: { shown?: unknown[]; outcome?: string | null }) {
  return fakeDb({
    skills: () => ({
      data: skills.map((s, i) => ({ slug: s.id, label: s.label, plain: s.plain, from_month: s.from, sort_order: i, replaces: s.replaces, suggested_by: s.suggestedBy })),
      error: null,
    }),
    baby_skills: () => ({ data: ["sits-alone", "crawls", "walks"].map((slug) => ({ skills: { slug } })), error: null }),
    idea_shown: () => ({ data: opts.shown ?? [], error: null }),
    idea_feedback: () => ({ data: opts.outcome ? { outcome: opts.outcome } : null, error: null }),
  });
}

const row = (status: string, slug = "towel-treasure") => ({
  shown_at: "2026-12-14T16:00:00Z",
  ideas: { id: "idea-uuid", status, slug, title: "Towel treasure", time_label: "3 minutes", objects_title: "Grab", objects: ["1 tea towel"], steps: [{ text: "Cover it.", image: "/x.svg", alt: "x" }], why: "w", toy_tip: "secret tip", working_on: "w", next_try: "n", min_age_months: 6, max_age_months: 12, required_skills: [] },
});

describe("what the partner sees", () => {
  it("shows the skills the baby is into (walks hides crawls) and the latest approved idea", async () => {
    const { db } = viewDb({ shown: [row("draft", "hidden-draft"), row("approved")], outcome: "worked" });
    const view = await loadShareView(db, family, NOW);
    expect(view.name).toBe("Emil");
    expect(view.ageMonths).toBe(9);
    expect(view.skills).toEqual(["Sits alone", "Walks"]);
    expect(view.idea).toEqual({
      title: "Towel treasure",
      objects: ["1 tea towel"],
      steps: [{ text: "Cover it.", image: "/x.svg", alt: "x" }],
      worked: true,
    });
  });

  it("has no idea yet when nothing was shown, and no 'worked' without a worked tap", async () => {
    expect((await loadShareView(viewDb({}).db, family, NOW)).idea).toBeNull();
    const { db } = viewDb({ shown: [row("approved")], outcome: "didnt_work" });
    expect((await loadShareView(db, family, NOW)).idea?.worked).toBe(false);
  });

  it("holds nothing private: no ids, secrets, family id or toy tip", async () => {
    const { db } = viewDb({ shown: [row("approved")], outcome: "worked" });
    const json = JSON.stringify(await loadShareView(db, family, NOW));
    for (const secret of ["fam-1", "idea-uuid", "secret tip", "share_secret", "owner"]) expect(json).not.toContain(secret);
    expect(Object.keys(JSON.parse(json)).sort()).toEqual(["ageMonths", "idea", "name", "skills"]);
  });
});

describe("skills the baby is into now", () => {
  it("drops a tapped skill that a later tapped one replaces, and keeps tap order", () => {
    expect(currentSkills(skills, ["sits-alone", "crawls", "walks"]).map((s) => s.id)).toEqual(["sits-alone", "walks"]);
    expect(currentSkills(skills, ["bangs", "babbles"]).map((s) => s.id)).toEqual(["bangs", "babbles"]);
    expect(ideas.length).toBeGreaterThan(0);
  });
});

describe("the restore link", () => {
  beforeEach(() => cookieJar.clear());

  it("puts the cookie on a new phone only for a secret that matches a family", async () => {
    let asked = "";
    fakeClient.current = {
      from: () => ({
        select: () => ({
          eq: (_c: string, v: string) => {
            asked = v;
            return { maybeSingle: async () => ({ data: v === hashSecret("right") ? { id: "fam-1" } : null, error: null }) };
          },
        }),
      }),
    };
    expect(await restoreFromSecret("wrong")).toBe(false);
    expect(cookieJar.has(OWNER_COOKIE)).toBe(false);
    expect(await restoreFromSecret("right")).toBe(true);
    expect(asked).toBe(hashSecret("right"));
    expect(cookieJar.get(OWNER_COOKIE)).toBe("right");
  });

  it("rejects missing, odd and very long secrets without asking the database", async () => {
    fakeClient.current = null;
    for (const s of [undefined, null, 5, "", "x".repeat(201)]) expect(await restoreFromSecret(s)).toBe(false);
  });

  it("gives the restore secret to the owner only", async () => {
    fakeClient.current = {
      from: () => ({
        select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { id: "fam-1", baby_name: "Emil", birth_date: "2026-03-15" }, error: null }) }) }),
      }),
    };
    expect(await currentOwnerSecret()).toBeNull(); // no cookie
    cookieJar.set(OWNER_COOKIE, "mine");
    expect(await currentOwnerSecret()).toBe("mine");
  });
});
