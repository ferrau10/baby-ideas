# Baby Ideas: product spec

## Problem
A tired parent of a 6-12 month old does not know what to play with their baby right now. Google, Instagram and generic baby apps give too many results and assume a 'typical' baby. The parent ends up scrolling instead of playing and feels unsure they are giving the baby what it needs.

## Users
- **Mara, the tired co-parent** (main user): home during daytime awake time, low energy, wants one idea now.
- **Jonas, the partner** (read-only): plays in the evening or on weekends, wants to know what the baby is into and what to grab.
- **Lena, the value-conscious buyer**: will buy a cheap toy if it clearly fits. For v1 this is only a short text tip, with no shop and no buying.

## Needs (all approved by the founder)
1. Get one play idea in seconds when tired.
2. Match ideas to what the baby does now, not only age in months.
3. Spot milestones without a clinical checklist.
4. Use everyday objects at home.
5. Feel confident the baby is getting what it needs.
6. Share what the baby is into with the partner.
7. (Lower priority) A fast, trusted toy pick.

## Scope for v1 (matches prototype v3)
- **Welcome:** one tap on Start, no sign-up. The app remembers the baby on this phone.
- **Home:** one big button starts the flow.
- **What is the baby doing?** Skills are shown first by the baby's age. After each tap, later skills in the same area appear and skills already implied are hidden. For example, if 'walks' is tapped, 'crawls' is not asked.
- **Your idea:** one idea at a time with everyday objects, short steps and a simple drawing for each idea.
- **Another idea:** a 'show me another' button. The second idea can include a short text-only toy tip, with no link and no buy button.
- **Worked / didn't work:** one tap each. 'Worked' leads to a calm, no-score note on what the baby is working on.
- **Share:** Mara copies a private link. Jonas opens it with no sign-in and sees the baby's current skills and the latest idea (read-only).
- **New phone:** a private 'restore link' brings the baby's profile back on another phone.
- **Content:** about 30-40 hand-written ideas for 6-12 months and about 8-10 skills per area. All content must be reviewed by the founder before it goes live.

## Out of scope
- Toy shopping, shop links and same-day delivery.
- Medical advice, screening or diagnosis; no scores or comparing with other babies.
- Babies under 6 or over 12 months.
- Photo or video tracking, social feed or community.
- Native App Store and Google Play apps (this is an installable web app).
- Accounts with email or password, analytics, and AI-generated ideas.
- A custom domain (skipped for v1; the app uses its Vercel address).

## Success metrics (tested with 5 parents)
- An idea appears in under 30 seconds from opening the app.
- At least 4 of 5 say the idea fit the baby's current stage.
- At least 3 of 5 try the idea right away.
- After one week, confidence is 4 or higher out of 5.
- At least 2 parents use it 3 or more times in a week.
- At least 1 in 3 invited partners open the share link on their own.

## User stories
- As Mara, I tap Start and then a few skills, and I get one idea in under 30 seconds.
- As Mara, I tap 'show me another' when an idea doesn't suit me.
- As Mara, I tap 'worked' or 'didn't work' so future ideas fit better.
- As Mara, I read a calm note on what Emil is working on so I feel reassured.
- As Mara, I copy a private link and send it to Jonas.
- As Mara, I restore Emil's profile on a new phone with my private restore link.
- As Jonas, I open a link and see what Emil is into now and the latest idea, without signing in.

## Assumptions to validate
- One suggestion is better than a short list.
- Choosing skills is quick for a tired parent (the riskiest step).
- Parents trust ideas from a new product, and the problem is strong enough to bring them back.
- The partner will really open the shared link.

## Safety and trust
- Every idea is marked reviewed by the founder before it is shown. Each idea has a short safety note (for example, 'stay within arm's reach', 'no small parts').
- The app says plainly that it gives play ideas, not medical advice.
- Share and restore links are secret and can be reset.