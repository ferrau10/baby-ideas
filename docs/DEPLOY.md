# Putting Baby Ideas online (Vercel + Supabase)

The app is built and tested. Nothing has been deployed from this repository by the build agent: the build rules
do not let it deploy or create accounts. These are the steps to go live on the default Vercel address
(no custom domain in v1). If DT Studio is connected to your Vercel and Supabase it can do steps 2 and 3 for you.

## 0. What you need

- Your GitHub repo (this one), a Vercel account and a Supabase project (see `docs/LAUNCH_CHECKLIST.md`, steps 1 and 2).
- From Supabase, Project Settings, API: the Project URL, the `anon` key and the `service_role` key.
  The `service_role` key is private: it goes only into Vercel's settings, never into a file in the repo, a message or a screenshot.

## 1. Set up the database (Supabase SQL editor, in this order)

1. Run `supabase/migrations/20261215000000_create_tables.sql` (the tables, with data access rules on and no public policies).
2. Run `supabase/seed/skills.sql` (the skills list). Safe to run again.
3. Run `supabase/seed/ideas.sql` (the 38 ideas, all as **draft**). Safe to run again; it never changes a status.

## 2. Put the settings in Vercel

1. In Vercel choose **Add New... Project**, import the GitHub repo and keep the detected **Next.js** settings.
2. Before the first deploy, open **Environment Variables** and add these three (for Production, and Preview if you want previews to work):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
3. Optional: `NEXT_PUBLIC_DT_FEEDBACK_URL`. Leave it empty to hide the Feedback button; DT Studio sets it when it is on.
4. Optional: set the Function Region to the one closest to your Supabase project, so each tap is quicker.
5. Deploy. Keep the default `https://<project>.vercel.app` address.

## 3. Check it (about a minute, from your computer)

```bash
node scripts/smoke.mjs https://<project>.vercel.app
```

It reads public pages only. It checks that the database is connected, the pages, manifest, icon and service worker open,
that private pages refuse a visitor without the private cookie, that a wrong partner link shows nothing, that the security
headers are on, and (add `--secret <your service_role key>` to prove it) that your service role key appears nowhere.
It also works against `http://localhost:3000`.
You can also open `/api/health`: `connected` is good, `no_tables` means step 1 was not run, `not_configured` means the three settings are missing in Vercel.

## 4. Approve the ideas

Read `docs/IDEA_REVIEW.md`, then approve the ideas you are happy with in the Supabase SQL editor
(`update public.ideas set status = 'approved' where slug = '...';`). Until you approve some, the app says it has no idea yet.
You do not need to redeploy after approving.

## 5. Click through it on a real phone (about 8 minutes)

Open the live address on your phone and tick each line:

- [ ] Start: type a name, pick the birth date or the age, tap Start. Home greets the baby by name. Close the tab and open it again: the baby is still there.
- [ ] Home, then "Get an idea for now", then tap a skill or two, then "Show me one idea". An idea with drawings shows up in well under 30 seconds (it takes three taps from Home).
- [ ] "Show me another" gives a different idea and shows the toy tip as plain text (no link, no button).
- [ ] "Worked" shows the calm "Lovely, saved" screen with a short note about what the baby is working on. "Didn't work" moves on. Go back to Home: "Last idea you tried" is there.
- [ ] Share: copy the link, open it in a private browser tab. It opens with no sign-in, shows the skills and the latest idea, and has nothing to edit.
- [ ] Share: "Stop sharing this link" makes a new link; the old one now says it is not active.
- [ ] Settings: "Show my restore link", copy it, open it on a second phone or browser. The baby comes back there.
- [ ] Add to the home screen (iPhone: Safari, Share, Add to Home Screen. Android: Chrome, Install app). It opens full screen with the baby icon.
- [ ] Turn on airplane mode and open the app from the home screen: it opens and says it needs a connection. Nothing is lost.
- [ ] In the Supabase table editor, `families.owner_secret_hash` looks like a long hash (never the restore secret itself).

## Things to know

- The cookie that keeps the baby on a phone is marked "secure", so it only works over https. Vercel addresses are https.
- Preview deployments use the same database as production unless you create a second Supabase project for them.
- Sharing a restore link gives full access to that baby's page. It cannot be turned off without making a new baby (the share link can).
- If you rotate the `service_role` key in Supabase, update it in Vercel and redeploy.
