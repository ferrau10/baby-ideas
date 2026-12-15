# Checking the play ideas before they go live

There are 38 ideas in `supabase/seed/ideas.json`. They are all loaded as **draft**. The app shows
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
| 1 | `pots-and-spoon-band` | Pots and spoon band | 6-12 | sits-alone | 1 pot or plastic bowl; 1 wooden spoon; 1 lid |
| 2 | `towel-treasure` | Towel treasure | 6-12 | none | 1 tea towel; A favourite soft toy or a clean sock |
| 3 | `peekaboo-cloth` | Peekaboo with a cloth | 6-12 | none | 1 light cotton cloth or muslin square |
| 4 | `mirror-faces` | Faces in the mirror | 6-12 | none | 1 baby-safe, unbreakable mirror |
| 5 | `sock-puppet-hello` | Sock puppet hello | 6-12 | none | 1 clean, plain sock (no buttons or beads) |
| 6 | `clap-and-sing` | Clap along song | 6-12 | none | Nothing. Just your hands and your voice |
| 7 | `tummy-reach` | Reach for the toy | 6-9 | none | 1 soft toy or a rolled-up sock; 1 clean blanket or towel on the floor |
| 8 | `roll-to-toy` | Roll over to the toy | 6-9 | none | 1 soft toy; 1 clean blanket on the floor |
| 9 | `touch-basket` | Touch basket | 6-12 | none | 1 shallow box or basket; 1 clean soft sock; 1 tea towel; 1 wooden spoon; 1 soft fleece or flannel |
| 10 | `spinning-lid` | Spinning lid | 6-12 | none | 1 large pot lid with a smooth, rounded rim |
| 11 | `window-watching` | Window watching | 6-12 | none | 1 window with something to see outside |
| 12 | `point-and-say` | Point and say | 6-12 | none | 1 board book with thick pages and big pictures |
| 13 | `dance-and-sway` | Dance and sway | 6-12 | none | Some gentle music from a phone or radio |
| 14 | `pat-a-cake` | Pat-a-cake | 7-12 | none | Nothing. Just your hands and a rhyme |
| 15 | `pull-the-cloth` | Pull the cloth | 7-11 | sits-support | 1 tea towel; 1 soft toy |
| 16 | `roll-the-ball` | Roll the ball back and forth | 6-12 | sits-support | 1 soft ball, bigger than a tennis ball |
| 17 | `drop-and-look` | Drop and look | 7-12 | sits-alone | 1 laundry basket or large bowl; 2 or 3 soft toys, each bigger than a fist |
| 18 | `tower-and-knock` | Tower and knock | 7-12 | sits-alone | 3 or 4 plastic cups or light cardboard boxes |
| 19 | `put-in-take-out` | Put in, take out | 8-12 | sits-alone | 1 sturdy cardboard box (no staples or tape); 3 big soft toys or wooden spoons |
| 20 | `lid-on-lid-off` | Lid on, lid off | 8-12 | passes | 2 plastic tubs with lids, bigger than a fist; 1 soft toy that fits inside |
| 21 | `nesting-cups` | Cups inside cups | 8-12 | passes | 3 plastic cups or bowls that fit inside each other |
| 22 | `give-and-take` | Give and take | 7-12 | passes | 2 or 3 safe toys or a wooden spoon |
| 23 | `stir-the-pot` | Stir the pot | 8-12 | sits-alone | 1 large empty pot; 1 wooden spoon |
| 24 | `box-drum` | Box drum | 7-12 | bangs | 1 sturdy cardboard box (no staples or tape); 1 wooden spoon |
| 25 | `which-sounds-best` | Which sounds best? | 8-12 | bangs | 1 wooden spoon; 1 pot; 1 plastic tub; 1 cushion |
| 26 | `teddy-tea-party` | Teddy tea party | 9-12 | sits-alone | 2 soft toys; 1 plastic cup, empty |
| 27 | `where-did-it-go` | Where did it go? | 8-12 | sits-alone | 1 soft toy; 1 cushion |
| 28 | `animal-sounds` | Animal sounds | 7-12 | babbles | 2 or 3 soft toy animals |
| 29 | `chat-back-and-forth` | Chat back and forth | 6-12 | babbles | Nothing. Just your face and your voice |
| 30 | `wave-hello-goodbye` | Wave hello and goodbye | 9-12 | waves | 2 or 3 soft toys |
| 31 | `cardboard-tunnel` | Cardboard tunnel | 8-12 | crawls | 1 large cardboard box, open at both ends (no staples or tape); 1 soft toy |
| 32 | `chase-the-ball` | Chase the ball | 8-12 | crawls | 1 soft ball, bigger than a tennis ball |
| 33 | `cushion-hills` | Cushion hills | 8-12 | crawls | 2 or 3 firm cushions; 1 soft toy |
| 34 | `sofa-standing-toys` | Toys on the sofa | 8-12 | pulls-up | 1 sofa or low sturdy table; 2 or 3 safe toys |
| 35 | `cruise-toy-trail` | Toy trail | 9-12 | cruises | 1 sturdy sofa or low table; 3 safe toys |
| 36 | `push-the-basket` | Push the basket | 10-12 | cruises | 1 sturdy laundry basket; 2 or 3 folded towels |
| 37 | `stand-and-clap` | Stand and clap | 10-12 | stands-alone | 1 sturdy sofa or low table to hold; A song you know |
| 38 | `walk-to-me` | Walk to me | 10-12 | stands-alone | A clear, soft floor space |

## When you are done

Approve the ideas you are happy with, a few at a time, and open the app on a real phone to try them. If an idea
needs a change, change it in `scripts/ideas-data.mjs`, run `node scripts/generate-ideas.mjs` and run the ideas
SQL again. Its status stays as you set it.
