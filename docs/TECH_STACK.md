# Tech stack

Kept simple: one web app, one database, one host. These are the services you chose in the go-live plan. Nothing else is added.

## Services (binding)
| Need | Service | Settings (env var names) |
|---|---|---|
| Hosting | Vercel | none |
| Database | Supabase | NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY |
| Private link access (no sign-in) | Supabase (private share link, no sign-in) | same three Supabase settings |
| Domain | Skipped for v1 | the free *.vercel.app address is used |

## Framework and tools
- **Next.js (App Router) with TypeScript.** It deploys to Vercel with no extra setup and handles pages and server code in one project.
- **Tailwind CSS** for styling, mobile first, big tap targets.
- **Supabase JS client** (the only Supabase SDK). Used on the server side only.
- **Installable web app:** a hand-written web manifest, icons and a tiny service worker that caches the app shell. No extra PWA service.
- **Illustrations:** simple hand-made SVG drawings stored in the project (/public/illustrations), one per idea step or per idea. No image service.
- **Tests:** Vitest for the matching logic, plus TypeScript, lint and build checks. These are developer tools, not services.

## How access works without sign-in
- On first Start, the server creates a "family" row with two long random secrets: an **owner secret** and a **share secret**.
- The owner secret is kept in a secure cookie on Mara's phone. It is stored hashed in the database. The "restore link" contains the owner secret, and opening it on a new phone sets the cookie there.
- The share secret goes in Jonas's link. It only allows read-only viewing of skills and the latest idea.
- All database reads and writes go through Next.js server routes using the service role key. The browser never talks to the database directly. Data access rules are turned on for every table with no public policies, so the anon key cannot read anything.
- The service role key stays on the server and is never exposed to the browser.
- Mara can regenerate the share link (this makes the old one stop working).

## Data (plain list)
- families: baby name, birth date, hashed owner secret, share secret
- skills: name, emoji, typical age range, order, which skills it replaces (for example walks replaces crawls)
- baby_skills: which skills the baby has, per family
- ideas: title, objects, steps, illustration, age range, required skills, toy tip, status (draft or approved)
- idea_feedback: per family and idea, worked or didn't work, with date
- idea_shown: what was shown, so the same idea isn't repeated too soon

## Picking an idea (simple rules, no AI)
1. Keep only approved ideas for the baby's age window.
2. Drop ideas that need skills the baby doesn't have yet. Drop ideas the baby has clearly outgrown.
3. Drop ideas shown in the last 7 days and ideas marked "didn't work".
4. Prefer ideas that match the newest skills and ideas similar to ones that worked.
5. Pick one at random from the top few, so it doesn't feel repetitive.

## Hosting
- Vercel, from the code on GitHub. Settings are added in the Vercel project. No custom domain in v1.
- Supabase holds the database. Content is added by a seed file.

## Deliberately not used
No analytics, error monitoring, sign-in providers, email or message services, payments, extra AI providers, maps or image services. Use built-in features of Next.js, Vercel and Supabase, or leave it for later.