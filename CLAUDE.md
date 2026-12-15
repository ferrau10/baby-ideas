# CLAUDE.md

## What this product is
Baby Ideas is an installable web app for a tired parent of a 6-12 month old. They tap what the baby does now and get ONE simple play idea using everyday objects, in under 30 seconds. The partner can open a private link to see what the baby is into. It is not medical advice and never scores or compares babies.

## Source of truth
The clickable prototype is in `/prototype`. It is the UX source of truth: build every screen to match it (welcome, home, skills, idea, idea-2, worked, share). Do not redesign. If the prototype is unclear, choose the simplest option and write a short note in `DECISIONS.md`. Test screens at 390px phone width first.

## Product rules
- One idea at a time. Never show a long list of ideas.
- Skills screen: start with skills common for the baby's age, then adapt to taps. Skip easier skills that a tapped skill already includes (e.g. walking means do not ask about crawling), and offer a few later skills.
- Idea content: everyday objects, short steps, a simple SVG drawing, always with an adult watching, nothing a baby can choke on.
- Toy tip: short text only. No shop link, no buy button, no prices in v1.
- The note on the 'worked' screen is calm and has no score and no 'behind' or 'ahead' words.
- Plain, friendly wording for parents. No developer words in the UI.
- No sign-in. Owner access is a secret cookie; Jonas gets a read-only share token link.

## Chosen services (binding)
- Hosting: Vercel. Env vars: none.
- Database: Supabase. Env vars: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY.
- Auth: Supabase, private share link, no sign-in. Same three env vars. Do not use email or social sign-in.
- Domain: skipped for v1. Use the default vercel.app address.

## HARD RULE
No other service, SDK, account or API key may be added. That means no error monitoring, analytics, social logins, extra AI providers, email or SMS providers, payment tools or similar. Use the platform's built-in features (Next.js, Vercel, Supabase) or leave the feature for later. If a task seems to need something else, stop and ask the founder.

## Tech and conventions
- Next.js App Router, TypeScript (strict), Tailwind CSS. Small components, one folder per screen under `app/`.
- Supabase: database changes only as SQL files in `supabase/migrations`. Turn on data access rules (RLS) for every table. Library tables (skills, ideas) are read-only for the anon key. Profile, taps and share tables have no public access and are used only from server code with the service role key.
- The service role key is used only in server code. Never import it in client components and never prefix it with NEXT_PUBLIC_.
- Never log or display tokens. Store only a hash of the owner token. Tokens come from a secure random generator and are at least 32 bytes.
- Collect only baby's first name and birth month or age. No photos, no other personal data.
- Keep the skill-adaptation and idea-choice logic in plain functions in `lib/` with unit tests.
- Drawings are SVG files in `public/ideas/`. Content for skills and ideas is in `supabase/seed`.
- Secrets only in `.env.local` (git-ignored). Keep `.env.example` with the variable names and no values.

## How to verify your work
Before saying a milestone is done, run: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`. Then open the app, walk the screens against `/prototype` at 390px width, and check: first idea appears in under 30 seconds from opening; skills adapt as described; 'show me another' gives a different idea; share link works in a private window with no sign-in; the old share link stops working after a new one is made. Report what you checked and anything you could not check.

## Working style
One milestone per session. Make small commits with clear messages. Do not add features outside the milestone.

## Services: hard rule
Use ONLY these services from the founder's locked go-live plan. Do NOT add any other service, SDK, account or API key
(no error monitoring such as Sentry, no analytics, no social logins such as Facebook or Google developer apps, no extra
AI providers, no SMS or search services), even if it would be nice. Each one means another account the founder must
create. If something seems to need another service, use the chosen platform's built-in features (e.g. email-link sign-in instead of social
login, the host's logs instead of an error tracker), or leave it out and list it under "Add later" in the README.
- Vercel (hosting: Put the app online so you can open it from your phone)
- Supabase (database: Save Emil's skills, the 30-40 play ideas and 'worked / didn't work' taps). Env vars: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY
- Supabase (private share link, no sign-in) (auth: Keep Emil's profile private and give Jonas his own view link). Env vars: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY
Sign-in (D-028): email sign-in with Supabase Auth (one-time code or magic link). Supabase sends these emails: DT
Studio points it at the app's own domain once email is set up (#173), so the app needs no email code for sign-in. No Google or other social sign-in.
Honesty (#217): never fake a feature silently. If a feature can't work for real (a platform doesn't allow it, or it
needs an approval or account the founder doesn't have yet), build a clearly labelled demo version in the app ("Demo:
not connected yet") and list it in the README under "Not working yet", with why and what would make it real.

## Build milestones
1. **Set up the project and tooling** - Create the Next.js and TypeScript project with Tailwind, lint, typecheck and test scripts, and an .env.example listing the three Supabase variable names. Keep /prototype untouched. Check that npm run build passes.
2. **Build all seven screens with sample data** - Rebuild welcome, home, skills, idea, idea-2, worked and share to match /prototype at phone width, using fixed sample content and simple navigation. No database yet. Add the installable web app manifest and icons.
3. **Connect Supabase and create the tables** - Add Supabase with the three env vars. Write migrations for skills, ideas, profiles, skill taps, idea feedback and share links. Turn on data access rules: library tables read-only, everything else server-only. Add a server-only database helper.
4. **Create Emil's profile without sign-in** - The Start tap asks for Emil's name and age (use the prototype's way, otherwise a simple months stepper), creates the profile, and saves a hashed owner token with a secure cookie. Home then recognises Emil on this phone.
5. **Build the adaptive skills screen** - Seed about 8-12 skills for 6-12 months with an age range and a list of easier skills each one includes. Show age-based skills first, hide skills already implied, offer a few later ones, and save the taps. Add unit tests for this logic.
6. **Add the 30-40 ideas and drawings** - Seed 30-40 hand-written ideas with everyday objects, short steps, linked skills, safety note and a simple SVG drawing each. Write a clear first draft and mark it as needing the founder's safety review.
7. **Show one idea, another, and a toy tip** - Pick one idea that fits Emil's current skills and avoids recent repeats. 'Show me another' gives a different one, which includes a short toy tip with no link and no buy button. Test the choice logic.
8. **Save 'worked' taps and the calm note** - Save 'Worked' and 'Didn't work' per idea and use them to choose later ideas. Show the 'Nice, noted' screen with a short, calm note on what Emil is working on, with no score and no comparing.
9. **Add the private share link for Jonas** - Create a share token and a read-only page showing Emil's name, current skills and latest idea, with no sign-in. Add a copy button and a 'make a new link' action that switches off the old one. Check it in a private browser window.
10. **Polish, safety wording and speed check** - Add friendly empty and error states, a short 'not medical advice, always watch your baby' line, readable text sizes and touch targets. Check that an idea shows in under 30 seconds on a phone.
11. **Deploy to Vercel and test on a phone** - Deploy to the founder's Vercel on the default vercel.app address (domain skipped for v1). Add the three Supabase env vars in Vercel, run the migrations and seed on the live database, then test the full flow and the share link on a real phone and add the app to the home screen.
