# Tech stack

Kept simple: one web app, one database, one host. Only the services the founder chose.

| Part | Choice | Why |
|---|---|---|
| App | Next.js (App Router) with TypeScript | Deploys to Vercel with no extra setup; one codebase for screens and server code |
| Look | Tailwind CSS | Quick to match the prototype screens, phone first |
| Hosting | Vercel | Chosen in the go-live plan. Uses the free vercel.app address because a domain was skipped for v1 |
| Database | Supabase (Postgres) | Chosen in the go-live plan. Stores skills, ideas, Emil's profile, taps and share links |
| Access without sign-in | Private tokens, no accounts | Chosen: 'Supabase (private share link, no sign-in)'. Mara's phone holds a secret cookie; Jonas gets a separate read-only link |
| Drawings | Simple SVG files in the app | No image service needed; fast to load |
| Installable | Web app manifest and icons | Lets people add it to the phone home screen. No extra libraries |
| Checks | Vitest for the skill and idea logic, ESLint, TypeScript | Local developer checks only, not hosted services |

## How data access works
- Emil's profile is created on the first Start tap. The server makes a long random owner token, saves only its hash, and sends the token to the phone in a secure cookie.
- A separate long random share token is created for Jonas. His page is read-only and shows only Emil's name, current skills and latest idea.
- All reads and writes of private data go through server code using the Supabase service role key. That key never reaches the browser.
- Data access rules are on for every table. The skills and ideas library tables allow read-only public access with the anon key. Profile, taps and share tables allow no public access.
- Mara can make a new share link, which switches off the old one.

## Env vars (only these)
- NEXT_PUBLIC_SUPABASE_URL
- NEXT_PUBLIC_SUPABASE_ANON_KEY
- SUPABASE_SERVICE_ROLE_KEY
- Vercel needs no extra settings of its own.

## Not used on purpose
No error monitoring, analytics, email or SMS service, social logins, AI provider, payment service, or shop links in v1.