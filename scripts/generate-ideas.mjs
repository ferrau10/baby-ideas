// Builds the idea seed files and drawings from scripts/ideas-data.mjs:
//   supabase/seed/ideas.json, supabase/seed/ideas.sql, public/illustrations/*.svg, docs/IDEA_REVIEW.md
// Run:  node scripts/generate-ideas.mjs
// Every idea is written as DRAFT. Nothing here ever approves an idea.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { ideas } from "./ideas-data.mjs";
import { svg } from "./drawings.mjs";

const first = JSON.parse(readFileSync(new URL("./ideas-first-two.json", import.meta.url), "utf8"));

const rows = [
  ...first.map((r) => ({ ...r, status: "draft" })),
  ...ideas.map((i) => ({
    slug: i.slug,
    title: i.title,
    time_label: i.time,
    objects_title: i.objectsTitle,
    objects: i.objects,
    steps: i.steps.map((s, n) => ({ text: s.text, image: `/illustrations/${i.slug}-${n + 1}.svg`, alt: s.alt })),
    illustration: null,
    why: i.why,
    toy_tip: i.toyTip ?? null,
    working_on: i.workingOn,
    next_try: i.nextTry,
    min_age_months: i.min,
    max_age_months: i.max,
    required_skills: i.req,
    status: "draft",
  })),
];

mkdirSync(new URL("../public/illustrations/", import.meta.url), { recursive: true });
for (const i of ideas) {
  i.steps.forEach((s, n) => writeFileSync(new URL(`../public/illustrations/${i.slug}-${n + 1}.svg`, import.meta.url), svg(s.scene)));
}

writeFileSync(new URL("../supabase/seed/ideas.json", import.meta.url), JSON.stringify(rows, null, 2) + "\n");

const q = (v) => (v === null ? "null" : "'" + String(v).replace(/'/g, "''") + "'");
const arr = (a) => (a.length ? "array[" + a.map(q).join(", ") + "]::text[]" : "'{}'::text[]");
const values = rows
  .map(
    (r) =>
      "  (" +
      [q(r.slug), q(r.title), q(r.time_label), q(r.objects_title), arr(r.objects), q(JSON.stringify(r.steps)) + "::jsonb", q(r.illustration), q(r.why), q(r.toy_tip), q(r.working_on), q(r.next_try), r.min_age_months, r.max_age_months, arr(r.required_skills), q(r.status)].join(", ") +
      ")",
  )
  .join(",\n");

writeFileSync(
  new URL("../supabase/seed/ideas.sql", import.meta.url),
  `-- Baby Ideas: the first ${rows.length} play ideas, loaded as DRAFT. The live app shows only ideas whose status is approved.
-- Safe to run again: it updates the text but never changes an idea's status, so an idea you approved stays approved.
-- Check the ideas first (see docs/IDEA_REVIEW.md), then approve them one at a time, for example:
--   update public.ideas set status = 'approved' where slug = 'peekaboo-cloth';
-- Source of truth: ideas.json in this folder. Run in the Supabase SQL editor after the migrations.

insert into public.ideas (slug, title, time_label, objects_title, objects, steps, illustration, why, toy_tip, working_on, next_try, min_age_months, max_age_months, required_skills, status)
values
${values}
on conflict (slug) do update set
  title = excluded.title,
  time_label = excluded.time_label,
  objects_title = excluded.objects_title,
  objects = excluded.objects,
  steps = excluded.steps,
  illustration = excluded.illustration,
  why = excluded.why,
  toy_tip = excluded.toy_tip,
  working_on = excluded.working_on,
  next_try = excluded.next_try,
  min_age_months = excluded.min_age_months,
  max_age_months = excluded.max_age_months,
  required_skills = excluded.required_skills;
`,
);

// The review sheet for the founder.
const table = rows
  .map(
    (r, n) =>
      `| ${n + 1} | \`${r.slug}\` | ${r.title} | ${r.min_age_months}-${r.max_age_months} | ${r.required_skills.join(", ") || "none"} | ${r.objects.join("; ")} |`,
  )
  .join("\n");
const review = readFileSync(new URL("./idea-review-intro.md", import.meta.url), "utf8");
writeFileSync(new URL("../docs/IDEA_REVIEW.md", import.meta.url), review.replace("{{COUNT}}", String(rows.length)).replace("{{TABLE}}", table));

console.log(`Wrote ${rows.length} ideas and ${ideas.length * 3} drawings.`);
