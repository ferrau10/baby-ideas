# CLAUDE.md

## What this product is
Baby Ideas is an installable web app for tired parents of 6-12 month old babies. In about 30 seconds a parent taps what the baby is doing now and gets ONE play idea with everyday objects at home, with a simple drawing. They can tap 'show me another', mark 'worked / didn't work', read a calm no-score note on what the baby is working on, and share a private read-only link with their partner. Main user is Mara (tired co-parent); Jonas is the partner who views; Lena sees a short toy tip only.

## Source of truth for UX
The clickable prototype in `/prototype` is the UX source of truth. Screens: welcome, home, skills, idea, idea-2, worked, share. Build from it as is (founder decision). Match its flow, copy and layout. Only addition: a name and age-in-months field on first open. If something is unclear, follow the prototype and do not invent new screens or features.

## Hard rules
- **No other service, SDK, account or API key may be added.** That includes error monitoring, analytics, social logins, extra AI providers, email or SMS providers, payment tools, image or file services. Use the built-in features of the chosen platforms or leave it for later.
- Only these services are allowed:
  - Hosting: Vercel (no settings).
  - Database and private link access: Supabase. Settings: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`.
  - Domain: none for v1 (use the default Vercel address).
- `SUPABASE_SERVICE_ROLE_KEY` is used only in server code and is never sent to the browser or committed. Keep a `.env.example` with names only.
- No sign-in screens. Access works through private keys: an owner key kept on Mara's phone and a separate read-only view key in the partner link. Store only hashes of keys in the database. Keys are 32+ random bytes.
- Turn data access rules on for every table with no public policies. All reads and writes go through server routes.
- Never build medical advice, scoring, comparing the baby with others, toy shopping links or buy buttons, photo or video tracking, or community features.
- Do not build new-phone recovery. It is an open founder decision.

## Conventions
- Next.js App Router, TypeScript strict, Tailwind. Mobile-first (design for a 390px wide screen), large tap targets, one main action per screen.
- Plain, calm, short copy. Plain words for parents. No jargon on screen.
- Skills logic: first show skills typical for the baby's age; then add later skills based on what was tapped; never ask about skills already surpassed (walking hides crawling). Show about 8-10 at a time.
- Idea choice: use only ideas whose needed skills the baby has or is working on; avoid recent repeats; rank lower ideas marked 'didn't work'.
- Every idea includes: title, everyday objects, 2-4 short steps, an SVG drawing, a safety line.
- Toy tip is text only and optional.
- Keep code small and readable. Put idea and skill content in one seed file that the founder can review.
- Work one milestone at a time. Do not start the next one until the current one is verified.

## How to verify work
- Run `npm run lint`, `npm run typecheck`, `npm test` and `npm run build`; all must pass.
- Run the app and walk through the changed screens at 390px width. Compare each with the matching screen in `/prototype`.
- Check that the main flow (open, tap skills, see idea) takes under 30 seconds and few taps.
- Check that the partner link is read-only and works without sign-in in a private window.
- Check that no secret appears in browser code or git.
- Before finishing, confirm no new dependency introduces a hosted service.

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
1. **Set up the project skeleton** - Create a Next.js + TypeScript + Tailwind project next to /prototype, with lint, typecheck, tests, a .env.example listing only the three Supabase setting names, and a README. Confirm it builds.
2. **Build the screens with sample data** - Rebuild the seven prototype screens (welcome, home, skills, idea, idea-2, worked, share) in mobile-first code using hard-coded sample data. Match the prototype's flow and copy.
3. **Connect Supabase and create the tables** - Add the database tables (profiles, skills, ideas, profile_skills, idea_feedback, idea_views) as a migration. Turn data access rules on with no public access. Add a server-only Supabase helper using the three settings.
4. **Load skills and the first ideas** - Write one seed file with the skills by age (6-12 months, with 'makes obsolete' and 'often comes next' links) and 30-40 ideas with objects, steps, safety line and optional toy tip. Add a script to load it. Mark content as draft until the founder's checks are done.
5. **Remember the baby on this phone** - On first Start, ask for the baby's name and age in months, create a profile, and keep a private owner key on the phone. Store only its hash. Reopening goes straight to Home.
6. **Make the skills screen smart** - Show about 8-10 skills for the baby's age, add later skills as they are tapped, and hide skills already surpassed. Save taps to the database. Add tests for the walking-hides-crawling case.
7. **Pick one idea and handle feedback** - Choose one idea that fits the tapped skills, with 'show me another' (avoiding repeats, with the optional text-only toy tip) and 'worked / didn't work' saved to the database. Add tests for idea choice.
8. **Add the calm 'Nice, noted' note** - After 'worked', show a short, no-score note about what the baby is working on, based on the latest tapped skills. Keep wording calm and with no comparing or medical claims.
9. **Draw the steps for each idea** - Create simple SVG line drawings for every idea (one image or a short strip per idea), shown on the idea screen. Keep them light and fast to load.
10. **Add the private partner link** - Create a separate read-only view key. The share screen copies the link and previews what the partner sees: current skills and the latest idea. The link works with no sign-in and shows no edit actions.
11. **Make it installable and polish it** - Add the web manifest, icons and home-screen install behaviour. Check tap sizes, text size, loading speed, empty states and a Playwright test of the full flow on a phone-size screen.
12. **Deploy to Vercel and test live** - Connect the code to the founder's Vercel, add the three Supabase settings there, and run the database setup and content load on the live database. No custom domain for v1: use the default Vercel address. Test the full flow and the partner link on a real phone.
