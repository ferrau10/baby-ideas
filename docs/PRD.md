# Baby Ideas: product spec

## Problem
A tired parent of a 6-12 month old often does not know what to play with their baby right now. Google, Instagram and generic baby apps give too many results and assume a 'typical' baby. The parent ends up scrolling instead of playing, and is unsure whether the baby is getting what they need.

## Users
- **Mara, the tired co-parent** (main user): home during daytime awake time, low energy, wants one idea in under 30 seconds.
- **Jonas, the partner who joins in** (secondary): plays evenings and weekends, wants to see what the baby is into now and what to grab. Opens a private link, no sign-in.
- **Lena, the value-conscious buyer** (later): will pay for a toy if it clearly fits. Only a small toy tip in v1, no shopping.

## Needs (all approved)
1. One play idea in seconds when tired.
2. Ideas matched to what the baby does, not only age in months.
3. A calm picture of milestones, with no clinical checklist.
4. Ideas using everyday objects at home.
5. A fast toy pick when worthwhile (v1: a tip only).
6. Sharing what the baby is into with a partner.
7. Feeling confident the baby gets what they need now.

## Scope for v1 (build from the prototype as is)
- Installable web app, phone first. No sign-up: the first tap on Start creates Emil's profile and the app remembers it on this phone.
- **Skills screen:** starts with skills common for Emil's age, then adapts to what was tapped. If a skill is already tapped (e.g. walking), easier skills it includes (e.g. crawling) are not asked, and a few later skills are offered.
- **Idea screen:** one idea at a time using everyday objects, with a simple drawing, short steps, 'Show me another' and 'Worked / Didn't work'.
- **Second idea:** shows a short toy suggestion with no shop link and no buy button.
- **Worked screen:** 'Nice, noted' plus a calm, no-score note on what the baby is working on.
- **Share screen:** Mara copies a private link; Jonas opens it with no sign-in and sees Emil's current skills and the latest idea (read only).
- About 30-40 hand-written ideas for 6-12 months, stored in the database.

## Out of scope
Toy shopping and delivery, medical advice or screening, ages under 6 or over 12 months, photos or video, social features, App Store or Google Play apps, sign-in with email or social accounts, AI-written ideas, analytics.

## Success metrics (to test with real parents)
- An idea appears in under 30 seconds from opening the app (5 parents).
- 4 of 5 testers say the idea fit their baby now.
- 3 of 5 try the idea right away.
- After a week, confidence score of 4 or more out of 5.
- 2 parents use it 3 or more times in a week.
- 1 in 3 invited partners opens the link on their own.

## User stories
- As a tired parent, I tap Start once and see the home screen the next time without signing up.
- As a parent, I tap what my baby does and get one idea with everyday objects within seconds.
- As a parent, I do not get asked about skills my baby has clearly moved past.
- As a parent, I tap 'Show me another' to get a different idea without a long list.
- As a parent, I tap 'Worked' or 'Didn't work' so the next ideas fit better.
- As a parent, I read a calm note on what my baby is working on, with no score and no comparing.
- As a partner, I open a private link and see what the baby can do now and what to try, without signing in.
- As a parent, I can see a toy tip that has no buy button.

## Assumptions to validate
- A single suggestion beats a short list.
- Tapping skills is fast enough for a tired parent.
- The problem happens often enough (a few times a week, mildly) for repeat use.
- Parents trust ideas from a new product.
- Partners will actually open the shared link.

## Safety
Ideas must be safe for the age: nothing small enough to choke on, always with an adult watching. The app states it is not medical advice and never says a baby is behind or ahead.