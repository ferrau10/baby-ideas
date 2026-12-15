# Tech stack

Kept small on purpose. Only the services the founder chose are used.

## Services (binding)
- **Hosting: Vercel.** Runs the app. No custom domain for v1, so the app uses its Vercel web address.
- **Database: Supabase (Postgres).** Stores the baby profile, skills, play ideas and 'worked / didn't work' taps.
- **Private links: Supabase** (no sign-in, no Supabase Auth users). Secret random links for the owner (restore link) and for the partner (view link).

Nothing else: no analytics, error monitoring, extra AI service, email provider or social login.

## App
- **Next.js (App Router) with TypeScript.** It deploys to Vercel with no setup, and one codebase covers pages and the small server code.
- **Tailwind CSS** for styling, copying the look of the prototype in /prototype.
- **Installable web app:** a web app manifest, icons and a simple offline fallback page. It is installable from the browser on phones.
- **Server code** (Next.js route handlers) is the only code that talks to Supabase with the secret key. The browser never reads the database directly.

## Why this way
- No sign-in means the first open takes one tap. A secret token kept on the phone identifies the baby's profile.
- Tokens are random and long. Only a scrambled (hashed) copy is stored in the database.
- The database has data access rules switched on with no public access, so only the server can read or write.
- Idea choice is plain rules: it matches the skills tapped, skips ideas already shown and skips ideas marked 'didn't work'. No AI is needed, which keeps it fast, cheap and safe.
- Drawings are simple SVG files stored in the code, one per idea. No file hosting service is needed.

## Data (simple)
- skills: name, area, typical age window, which skills it implies, 'working on' note
- ideas: title, objects, steps, drawing, which skills it fits, age window, safety note, optional toy tip, reviewed yes/no
- babies: name, age, hashed owner token, hashed share token
- baby_skills: skills tapped for each baby
- idea_events: idea shown, worked, didn't work, and when