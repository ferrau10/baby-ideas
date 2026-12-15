-- Baby Ideas: the skills list ("Sits alone", "Crawls", ...). Safe to run again: it updates by slug.
-- Source of truth: skills.json in this folder. Run in the Supabase SQL editor after the migrations.

insert into public.skills (slug, label, plain, emoji, from_month, to_month, sort_order, replaces, suggested_by)
values
  ('rolls-over', 'Rolls over', 'rolling over', null, 4, null, 10, '{}'::text[], '{}'::text[]),
  ('sits-support', 'Sits with a little help', 'sitting with help', null, 5, null, 20, '{}'::text[], '{}'::text[]),
  ('sits-alone', 'Sits alone', 'sitting alone', null, 6, null, 30, array['sits-support']::text[], '{}'::text[]),
  ('bangs', 'Bangs things', 'banging things', null, 6, null, 40, '{}'::text[], '{}'::text[]),
  ('passes', 'Passes hand to hand', 'passing things hand to hand', null, 6, null, 50, '{}'::text[], '{}'::text[]),
  ('babbles', 'Babbles', 'babbling', null, 6, null, 60, '{}'::text[], '{}'::text[]),
  ('crawls', 'Crawls', 'crawling', null, 7, null, 70, array['rolls-over', 'sits-support']::text[], '{}'::text[]),
  ('pulls-up', 'Pulls up to stand', 'pulling up to stand', null, 8, null, 80, array['sits-support']::text[], '{}'::text[]),
  ('cruises', 'Cruises along furniture', 'cruising', null, 9, null, 90, '{}'::text[], array['pulls-up', 'crawls']::text[]),
  ('waves', 'Waves bye-bye', 'waving', null, 9, null, 100, '{}'::text[], array['pulls-up', 'babbles']::text[]),
  ('stands-alone', 'Stands alone for a moment', 'standing alone', null, 10, null, 110, '{}'::text[], array['pulls-up', 'cruises']::text[]),
  ('walks', 'Walks', 'walking', null, 11, null, 120, array['crawls', 'cruises', 'pulls-up', 'stands-alone', 'sits-support', 'rolls-over']::text[], array['stands-alone', 'cruises']::text[])
on conflict (slug) do update set
  label = excluded.label,
  plain = excluded.plain,
  emoji = excluded.emoji,
  from_month = excluded.from_month,
  to_month = excluded.to_month,
  sort_order = excluded.sort_order,
  replaces = excluded.replaces,
  suggested_by = excluded.suggested_by;
