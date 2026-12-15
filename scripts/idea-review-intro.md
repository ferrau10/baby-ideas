# Checking the play ideas before they go live

There are {{COUNT}} ideas in `supabase/seed/ideas.json`. They are all loaded as **draft**. The app shows
**only approved ideas**, so until you approve some, the connected app says it has no idea for the baby yet.
Nothing in the code approves an idea. Only you do, in Supabase.

## How the approved flag works

Each idea has a `status` that is either `draft` or `approved` (the column that has been in the database since milestone 3).
The app only ever reads `approved` ones: the idea picker, the idea page and the partner link all ignore drafts.

Load the ideas (safe to run again, it never changes a status): run `supabase/seed/ideas.sql` in the Supabase SQL editor.

Approve one idea after you have checked it:

```sql
update public.ideas set status = 'approved' where slug = 'peekaboo-cloth';
```

Take one back out of the app at any time:

```sql
update public.ideas set status = 'draft' where slug = 'peekaboo-cloth';
```

See what is live: `select slug, status from public.ideas order by slug;`

## What you must check, for every idea

Read the idea on screen (or in the table below) with the drawings, and tick each of these.

1. **Safe objects.** Nothing small enough to swallow, no cords, strings or plastic bags, nothing hot, sharp or breakable, no food. Everything is bigger than a fist and has no loose parts.
2. **An adult is always close.** The idea says "Stay close while {name} plays." and any extra care (holding firmly, staying near a window, hands near the pot's edge) is clear.
3. **The age window is right.** The ideas are written for 6 to 12 months. Is the youngest age safe and sensible for the skills it needs?
4. **The skills it needs are right.** "Needs" means the baby has already tapped that skill (a later skill counts for earlier ones, so walks covers crawls).
5. **Gentle words.** No comparing, no "behind" or "ahead", no scores, no medical claims. The "working on" note always ends with "nothing to score".
6. **The toy tip is one short sentence.** No link, no brand, no shop and no buy button. It only shows on the second idea.
7. **The drawings match the words.** Each of the three drawings shows what its step says, with no loose small parts and nothing unsafe in the picture.
8. **Works with the family's home.** Everyday objects most homes have. No special equipment.

## Ideas that deserve a second look

I believe these need the closest check, because they involve movement, height, soft furnishings or a tricky everyday object:

- `push-the-basket`: a baby pushing a loaded laundry basket. Check the safety wording about weight, tipping and slopes.
- `cushion-hills`: crawling over cushions. Check that it is clear that only firm cushions are used, never pillows or duvets.
- `sofa-standing-toys`, `cruise-toy-trail`, `stand-and-clap`, `walk-to-me`: standing and walking. Check the "stay close and catch a wobble" wording and the soft floor.
- `spinning-lid`: a spinning pot lid. Check the "smooth, rounded rim" wording and that only an adult spins it.
- `mirror-faces`: check that the mirror is unbreakable and cannot fall.
- `tummy-reach` and `roll-to-toy`: tummy and rolling play. Check "only while awake and happy" and the age window (6 to 9 months).
- `window-watching`: check the wording about holding firmly and staying back from open windows.
- `peekaboo-cloth`: check that the cloth only ever goes over the adult's face, never the baby's.
- `touch-basket`: check the list of things in the basket is all big, soft or smooth.
- `dance-and-sway`: check the wording about holding the baby firmly.

## All ideas

| # | Slug | Title | Months | Needs | Everyday objects |
| - | ---- | ----- | ------ | ----- | ---------------- |
{{TABLE}}

## When you are done

Approve the ideas you are happy with, a few at a time, and open the app on a real phone to try them. If an idea
needs a change, change it in `scripts/ideas-data.mjs`, run `node scripts/generate-ideas.mjs` and run the ideas
SQL again. Its status stays as you set it.
