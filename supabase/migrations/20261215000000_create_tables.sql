-- Baby Ideas: first database schema.
-- All access goes through the Next.js server with the service role key.
-- Row Level Security is on for every table and there are no public policies,
-- so the anon key can read and write nothing.

create extension if not exists pgcrypto;

-- One row per baby/family. Only a hash of the owner secret is stored.
create table public.families (
  id uuid primary key default gen_random_uuid(),
  baby_name text not null check (char_length(baby_name) between 1 and 60),
  birth_date date not null,
  owner_secret_hash text not null unique,
  share_secret text not null unique,
  created_at timestamptz not null default now()
);

-- The list of skills ("Sits alone", "Crawls"). Content, same for every family.
create table public.skills (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  label text not null,
  plain text not null,
  emoji text,
  from_month smallint not null check (from_month between 0 and 36),
  to_month smallint check (to_month is null or to_month >= from_month),
  sort_order integer not null default 0,
  -- slugs of earlier skills hidden once this one is tapped (walks hides crawls)
  replaces text[] not null default '{}',
  -- later skills only show once one of these slugs has been tapped
  suggested_by text[] not null default '{}'
);

-- Which skills a baby has, per family.
create table public.baby_skills (
  family_id uuid not null references public.families (id) on delete cascade,
  skill_id uuid not null references public.skills (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (family_id, skill_id)
);

-- Play ideas. Only approved ideas appear in the live app.
create table public.ideas (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  time_label text not null,
  objects_title text not null,
  objects text[] not null default '{}',
  -- [{ "text": "...", "image": "/illustrations/x.svg", "alt": "..." }]
  steps jsonb not null default '[]'::jsonb,
  illustration text,
  why text not null,
  toy_tip text,
  working_on text not null,
  next_try text not null,
  min_age_months smallint not null check (min_age_months >= 0),
  max_age_months smallint not null check (max_age_months >= min_age_months),
  -- slugs of skills the baby needs before this idea fits
  required_skills text[] not null default '{}',
  status text not null default 'draft' check (status in ('draft', 'approved')),
  created_at timestamptz not null default now()
);

-- "Worked" or "didn't work", one answer per family and idea (the latest wins).
create table public.idea_feedback (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families (id) on delete cascade,
  idea_id uuid not null references public.ideas (id) on delete cascade,
  outcome text not null check (outcome in ('worked', 'didnt_work')),
  created_at timestamptz not null default now(),
  unique (family_id, idea_id)
);

-- What was shown to a family and when, so ideas are not repeated too soon.
create table public.idea_shown (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.families (id) on delete cascade,
  idea_id uuid not null references public.ideas (id) on delete cascade,
  shown_at timestamptz not null default now()
);

create index baby_skills_skill_id_idx on public.baby_skills (skill_id);
create index idea_feedback_idea_id_idx on public.idea_feedback (idea_id);
create index idea_shown_family_shown_idx on public.idea_shown (family_id, shown_at desc);
create index idea_shown_idea_id_idx on public.idea_shown (idea_id);
create index ideas_status_idx on public.ideas (status);

-- Data access rules: on for every table, and no policies at all.
alter table public.families enable row level security;
alter table public.skills enable row level security;
alter table public.baby_skills enable row level security;
alter table public.ideas enable row level security;
alter table public.idea_feedback enable row level security;
alter table public.idea_shown enable row level security;

-- Belt and braces: the public roles get no table permissions either.
-- The server uses the service role key, which is not affected by this.
revoke all on public.families, public.skills, public.baby_skills,
  public.ideas, public.idea_feedback, public.idea_shown
  from anon, authenticated;
