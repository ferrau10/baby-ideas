# CLAUDE.md

## What this is
Baby Ideas is an installable web app for a tired parent of a 6-12 month old. In under 30 seconds they get one play idea with everyday objects, matched to what the baby does now (not only age). It also gives a calm note on what the baby is working on, and a private link so the partner can see the same. It is not medical advice and never scores or compares babies.

## Source of truth for UX
The clickable prototype in `/prototype` (v3) is the UX source of truth. Screens: welcome, home, skills, idea, idea-2, worked, share. Match its flow, wording, layout and tone. Do not redesign screens or add screens or features not in the prototype. If something is unclear, ask the founder.

## Chosen services (binding)
- Hosting: Vercel. No env vars.
- Database: Supabase. Env vars: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`.
- Private share link (no sign-in): Supabase, same env vars as above.
- Domain: skipped for v1. Use the Vercel default address.

## HARD RULE
No other service, SDK, account or API key may be added. That means no error monitoring, analytics, social logins, extra AI providers, email or payment providers, or similar. Use the built-in features of Next.js, Vercel and Supabase, or leave the feature for later. If a task seems to need something else, stop and ask the founder.

## Stack
Next.js (App Router), TypeScript, Tailwind CSS, Supabase (Postgres), deployed on Vercel.

## Conventions
- `SUPABASE_SERVICE_ROLE_KEY` is used only in server code (route handlers, server actions). Never expose it to the browser and never prefix it with NEXT_PUBLIC.
- The browser never queries Supabase directly. All data access goes through server code.
- Every table has data access rules (RLS) turned on with no public policies. Schema changes live in `supabase/migrations`.
- Identify a baby by a long random token. Store only a hash of it. Keep the owner token in a cookie on the phone. Owner (restore) links and partner view links are different tokens. The view link is read-only.
- Idea choice uses plain rules, not AI: match tapped skills, skip ideas already shown, skip ideas marked 'didn't work'. Show only ideas with `reviewed = true`.
- Skills: show those typical for the baby's age first. After taps, add later skills in the same area. Hide skills implied by tapped ones (walks implies crawls).
- Toy tips are plain text only: no link, no buy button, no prices.
- Wording: short, calm, plain words. Never use scores, grades, 'behind' or 'ahead'.
- Mobile first. Big tap targets. The main flow must work with one thumb.
- Idea drawings are simple SVG files in the repo.
- Keep it simple: small files, clear names, no unneeded libraries.

## How to verify work
- Run `npm run lint`, `npm run typecheck` and `npm test` before saying a task is done.
- Run `npm run build` to be sure it builds for Vercel.
- Compare the screen with the matching screen in `/prototype`.
- Check the main flow on a phone-sized window: Start, skills, idea, show another, worked, share. An idea must appear in 3 taps or fewer after the skills are chosen.
- Open a share link in a private window and check that it works with no sign-in and has no edit buttons.
- Check that no secret key appears in browser code.
- Never commit secrets. Keep a `.env.example` with names only.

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
1. **Set up app skeleton and prototype screens** - Create the Next.js and Tailwind project with the 7 screens as static pages copied from /prototype, plus scripts for lint, typecheck, test and build. Add a `.env.example` with the Supabase variable names only.
2. **Add Supabase database and data access rules** - Wire in Supabase: create migrations for skills, ideas, babies, baby_skills and idea_events with data access rules on and no public access. Add a server-only database helper that uses the three Supabase env vars.
3. **Load skills and ideas content** - Add a seed file and script for about 30-40 ideas and the skills list. Mark all ideas as not reviewed until the founder checks them; only reviewed ideas show in the app. Include each idea's safety note and an SVG drawing.
4. **Build welcome, profile and phone memory** - One-tap Start creates Emil's profile (name and age as in the prototype), makes a secret owner token, stores a hash in Supabase and keeps the token in a cookie. Home opens straight away on later visits.
5. **Build the skills screen with age logic** - Show skills typical for the baby's age first. After each tap, add later skills in the same area and hide skills already implied. Save taps to Supabase. Keep it fast: it is the riskiest step.
6. **Build the idea screen and show another** - Pick one reviewed idea by the matching rules and show everyday objects, steps and the drawing. 'Show me another' gives a different idea and may include a text-only toy tip with no link.
7. **Add worked / didn't work and calm note** - Save each tap as an event in Supabase and use it in the next idea choice. 'Worked' leads to the calm 'what Emil is working on' note with no scores or comparing.
8. **Add the private share link for Jonas** - Create a separate secret view token, a copy-link button for Mara and a read-only page for Jonas showing current skills and the latest idea, with no sign-in. Allow Mara to reset the link.
9. **Add the private restore link** - Let Mara copy a private restore link that sets up Emil's profile on a new phone. Explain it in one plain sentence and allow resetting it.
10. **Make it installable, quick and accessible** - Add the web app manifest, icons and an offline fallback page. Check text size, contrast and tap size, and that an idea appears in under 30 seconds in a phone-sized test.
11. **Deploy to Vercel and run the final check** - Connect the code on GitHub to the founder's Vercel project, add the three Supabase settings in Vercel, run migrations and content on the live Supabase project and deploy to the default Vercel address (no custom domain in v1). Then walk through the full flow on a real phone, including share and restore links.
