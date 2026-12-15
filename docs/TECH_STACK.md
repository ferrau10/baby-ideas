# Tech stack

Kept simple: one web app, one database, one host. These are exactly the services chosen in the go-live plan.

## Chosen services
- **Hosting: Vercel.** Runs the app from the founder's own Vercel account. No settings needed for hosting itself.
- **Database: Supabase** (Postgres). Stores skills, the 30-40 ideas, baby profiles, skill taps and 'worked / didn't work' taps.
- **Private link access: Supabase** (no sign-in). Each baby profile has a private owner key (kept on Mara's phone) and a separate read-only view key (in Jonas's link). Both are long random keys stored hashed in the database.
- **Domain: skipped for v1.** Use the free address Vercel gives.

## App
- **Next.js (App Router) with TypeScript**: deploys well on Vercel; one codebase for screens and small server routes.
- **Tailwind CSS**: fast, mobile-first styling that matches the prototype.
- **Installable web app**: a web manifest and icons so it can be added to the home screen. No extra services or push tools.
- **Drawings**: simple SVG line drawings kept in the code, one set per idea. No image service.
- **Tests**: Vitest for the logic (skill choice, idea choice) and Playwright for the main flow on a phone-size screen. Both run locally, with no extra accounts.

## Why this design
- No sign-in keeps the 30-second flow. The private link keys protect data instead.
- All database reads and writes go through server routes using the Supabase server key. The browser never talks to the database directly. Data access rules are turned on for every table with no public access, so a leaked public key reveals nothing.
- Ideas and skills are seed data in the code, with a short script that loads them, so the founder can review them in one file.

## Settings (environment variables)
- NEXT_PUBLIC_SUPABASE_URL
- NEXT_PUBLIC_SUPABASE_ANON_KEY
- SUPABASE_SERVICE_ROLE_KEY (server only, never sent to the browser)

## Not used
No analytics, error monitoring, extra AI providers, email or SMS services, payment tools, social logins or other hosted services.

## Data (outline)
- profiles: id, baby name, birth month or age in months, owner key hash, view key hash, created at.
- skills: key, label, typical age range, group, 'makes obsolete' list, 'often comes next' list.
- ideas: id, title, everyday objects, steps, drawing, minimum age, skills needed, 'working on' skill, optional toy tip, safety line.
- profile_skills: profile, skill, when tapped.
- idea_feedback: profile, idea, worked or didn't work, when.
- idea_views: profile, idea, when shown (so the same idea is not repeated soon).