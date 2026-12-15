# CLAUDE.md

## What this product is
Baby Ideas is an installable web app for a tired parent of a 6-12 month old. The parent taps what the baby is doing today and gets ONE simple play idea using everyday objects, with a drawing of the steps. There is a "Show me another" button and a "Worked / Didn't work" tap. The partner can open a private, read-only link, with no sign-in, to see what the baby is into.

It is not a medical tool. No diagnosis, no scores, no comparing to other babies, no "behind" or "ahead".

## Source of truth for the UX
The validated prototype is in `/prototype`. Match its screens, flow, copy and tone: welcome, home, skills ("What is Emil doing?"), idea, idea-2 (another idea with a toy tip, no shop link, no buy button), worked, share. If the prototype and this file disagree about what the user sees, the prototype wins. Do not redesign screens. Do not add features that are not in the prototype or the product spec.

Key behaviours:
- Skills are shown by age first. After each tap, suggest later skills and hide skills the baby has clearly moved past (walks hides crawls). Show about 8-10 at a time.
- One idea at a time. Fewer than 4 taps from opening to idea. Idea within 30 seconds.
- Toy tip: one short sentence, with no link and no buy button.
- Partner view: read-only, no sign-in, reached by a private link.
- New phone: a private restore link.

## Services (binding: chosen by the founder)
- Hosting: **Vercel**. Env vars: none.
- Database: **Supabase**. Env vars: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
- Private link access (no sign-in): **Supabase**, same three env vars. Implemented with random secrets in the database, not Supabase Auth sign-in.
- Domain: skipped for v1. Use the default *.vercel.app address.

### HARD RULE
No other service, SDK, account or API key may be added. That means no error monitoring, analytics, social logins, email or messaging providers, payment providers, extra AI providers, image or font hosting services, or similar. Use the built-in features of Next.js, Vercel and Supabase, or leave the feature for later and say so. If a task seems to need something else, stop and ask the founder.

## Stack and conventions
- Next.js App Router, TypeScript (strict), Tailwind CSS. Mobile first, large tap targets, calm colours.
- Package manager: npm. Keep dependencies minimal; do not add a library for something easy to write.
- All database access happens in server code (route handlers or server actions) with the service role key. Never import the service role key into client code and never prefix it with NEXT_PUBLIC_. Turn on Row Level Security for every table with no public policies.
- Secrets: owner and share secrets are long random values (crypto.randomBytes, at least 32 bytes). Store only a hash of the owner secret. The owner secret lives in an httpOnly, secure, sameSite cookie. Never log secrets or put them in analytics (there is none).
- The share link is read-only and exposes only skills and the latest idea, never the restore link.
- Database changes go in `supabase/migrations/` as SQL files. Seed content goes in `supabase/seed/` (ideas and skills as data files).
- Ideas have a status: draft or approved. The live app shows only approved ideas. Never mark an idea approved yourself; the founder approves after the safety check.
- Illustrations are simple SVG files in `public/illustrations`. Keep a consistent, friendly line-drawing style.
- Copy: short, calm, plain words. No developer jargon in the interface. English only for v1.
- Safety in idea content: no small parts, no cords or plastic bags, adult always watching, no hot or sharp objects, no food unless clearly safe and supervised. Add "Stay close while Emil plays" style supervision hints where relevant. Do not give medical advice.
- Store the minimum: baby name, birth date, skills, feedback. No photos. No analytics.

## How to verify your work
Before saying a task is done, run and fix: `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build`. Then run the app (`npm run dev`) and click through the changed screens at a phone width (about 390px) and compare with `/prototype`. Check these when relevant:
- An idea appears within 4 taps of opening the app.
- Skills that the baby has moved past are not offered.
- Opening the app in a private window shows no data (cookies are required).
- The share link works without a cookie and shows nothing editable.
- The browser network tab shows no direct calls to the database and no service role key in client code.
Work one milestone at a time, keep commits small, and summarise what changed and what the founder must do (if anything) in plain words.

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
1. **Set up the app skeleton** - Create the Next.js + TypeScript + Tailwind project on GitHub, keep /prototype untouched, add the lint, typecheck, test and build commands, a simple phone-width layout shell, and a .env.example listing only the three Supabase setting names. Deploy-ready from the start, nothing else added.
2. **Build the screens with sample data** - Recreate the seven prototype screens (welcome, home, skills, idea, another idea, worked, share) in the real app, using a small built-in list of skills and ideas so the full flow can be clicked end to end. Match the prototype's layout, words and tone.
3. **Create the Supabase database** - Add migration files for families, skills, baby_skills, ideas, idea_feedback and idea_shown. Turn on data access rules for every table with no public policies. Add a server-only Supabase helper that uses the service role key, and a simple health check that proves the connection works.
4. **Save the baby and keep it on this phone** - On Start, ask for the baby's name and birth date (as in the prototype), create the family with a hashed owner secret and a share secret, and store the owner secret in a secure cookie. Home then greets the baby by name and works on reload.
5. **Add skills with age-based suggestions** - Load the skills from the database. Show age-appropriate skills first, then add later ones and hide skills already passed, based on what was tapped. Save taps to baby_skills. Add tests for the hide and suggest rules (walks hides crawls).
6. **Pick and show one idea** - Add the idea-picking rules (age window, required skills, not shown recently, not marked didn't work, prefer similar to worked). Show the idea with objects, drawn steps, and the "Show me another" button. Show the toy tip as plain text on the second idea only. Add tests for the picking rules.
7. **Save worked and didn't work taps** - Save feedback per family and idea. Show the calm "Nice, noted" screen with a no-score note about what the baby is working on, drawn from the newest skills. Use gentle wording with no comparing and no medical claims.
8. **Add the partner link and restore link** - Build the read-only share page opened by the private share secret (skills and latest idea, no sign-in), a copy button, and a way to make a new share link that stops the old one. Add the private restore link that sets the cookie on a new phone, shown in a calm settings area with a short warning to keep it private.
9. **Add the first 30-40 ideas and drawings** - Write the seed file with 30-40 hand-written ideas for 6-12 months using everyday objects, plus matching SVG drawings. Load them into Supabase as draft. Add an approved flag so only approved ideas show in the live app, and list what the founder must check. Do not mark ideas approved.
10. **Make it installable** - Add the web manifest, app icons, a home-screen prompt hint and a tiny service worker that caches the app shell so it opens fast. Check it installs on a phone and opens full screen.
11. **Polish, test and deploy to Vercel** - Check speed (idea in under 30 seconds), tap sizes, empty and error states, and that no secrets reach the browser. Deploy to the founder's Vercel using the Supabase settings in Vercel, on the default Vercel address (no custom domain in v1). Run the migrations and seed on the live database and click through the whole flow on a real phone.
