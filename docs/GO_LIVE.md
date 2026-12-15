# Go-live plan

Your app needs a place to live online (Vercel) and a place to save Emil's skills, the ideas and the partner link (Supabase). That is 2 accounts and DT Studio connects both in one click; the trade-off is that moving away from them later takes work. I recommend launching with no email sign-in, which saves a third account.

Chosen before any code was written (locked 2026-12-15). Estimated cost at launch: about $0/month. Prices are estimates; check each provider.

| Need | Service | Pricing | For |
|---|---|---|---|
| hosting | Vercel | Free for personal and testing use, then about $20/mo if you start charging money | Put the app online so you can open it from your phone |
| database | Supabase | Free for small projects (about 500 MB of data, plenty for launch), then about $25/mo | Save Emil's skills, the 30-40 play ideas and 'worked / didn't work' taps |
| auth | Supabase (private share link, no sign-in) | Free tier covers it; Supabase Pro is about $25/mo only if you outgrow free | Keep Emil's profile private and give Jonas his own view link |
| domain | _skipped for v1_ | - | Give the app a simple web address |

## hosting: Vercel

The Home, skills, idea and partner screens all need a web address that works on a phone, and that you can add to the home screen like an app.

Puts your app online at a web address that opens on any phone and can be added to the home screen like an app.

- Pricing: Free for personal and testing use, then about $20/mo if you start charging money
- Setup effort: low · Lock-in: medium · Automation: connect
- Considered instead: Netlify, Cloudflare Pages


### Setup
1. You sign up for Vercel (or log in) and click 'Connect' inside DT Studio to approve access
2. DT Studio creates the project and links it to your app's code on GitHub
3. DT Studio sets up the install-on-phone settings (app name, icon, home screen)
4. DT Studio puts the first version online and gives you a link to open on your phone
5. DT Studio saves the app's private settings for you, so you copy nothing

## database: Supabase

The 'What is Emil doing?' screen must remember the skills tapped. The 'Your idea' screen must pick from your hand-written ideas and remember what worked, so ideas get better fitted.

A ready-made place to save Emil's skills, your 30-40 ideas and the 'worked / didn't work' taps; DT Studio sets it up for you in one click, and the same account also covers the partner link.

- Pricing: Free for small projects (about 500 MB of data, plenty for launch), then about $25/mo
- Setup effort: low · Lock-in: medium · Automation: connect
- Considered instead: Firebase (Google), Airtable
- Env vars: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY


### Setup
1. You click 'Connect Supabase' in DT Studio and approve the access
2. DT Studio creates the project and the tables for skills, ideas and 'worked / didn't work' taps
3. DT Studio adds your 30-40 starter ideas and sets the data access rules so each family only sees its own baby's data
4. DT Studio saves the connection settings into the app on Vercel for you

## auth: Supabase (private share link, no sign-in)

The partner screen shows Emil's current skills and the latest idea, but only to people with the private link. Baby details should not be public.

Emil's profile lives in your Supabase account and Jonas opens a long, secret link, so nobody has to create a login; 1 account covers it, but anyone with the link can view.

- Pricing: Free tier covers it; Supabase Pro is about $25/mo only if you outgrow free
- Setup effort: low · Lock-in: medium · Automation: connect
- Considered instead: Supabase (email sign-in with one-time codes), Simple shared PIN on top of the private link (Supabase)
- Env vars: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY


### Setup
1. DT Studio connects to your Supabase account with one approval from you
2. DT Studio creates the profile data and a long random secret link code for the partner view
3. DT Studio sets data access rules so only the matching link can read Emil's skills and latest idea
4. DT Studio adds a 'new link' button so you can cancel the old one
5. You test the share link on Jonas's phone

## Not needed for v1
- **payments**: Toy shopping is out of scope for v1. The 'toy that would help' tip is just text, so nothing is sold in the app.
- **storage**: Parents don't upload photos or videos. The drawn steps ship with the app itself.
- **email**: No reminders or custom emails in v1, and no email sign-in (see the account tip).
- **analytics**: With 5 testers you can watch and ask them directly; usage stats can wait.
- **monitoring**: Your host's logs are enough to spot errors in v1.
- **other**: No AI in v1: the ideas are hand-written, so no extra AI provider or key is needed.
