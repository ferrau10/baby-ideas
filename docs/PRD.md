# Baby Ideas: product spec

## Problem
A tired parent of a 6-12 month old does not know what to play with their baby right now. Google and Instagram give too many results. Generic baby apps assume a "typical" baby, and the parent's baby does not fit that. The parent watches for milestones with no clear guide, so they feel unsure.

## Point of view
A tired parent needs one simple play idea for right now, matched to what their baby actually does today, so they can play instead of scrolling and feel confident the baby is getting what they need.

## Users
- **Mara, the tired co-parent** (main user). Home in the daytime awake windows, low energy. Wants one idea in under 30 seconds. (Founder confirmed.)
- **Jonas, the partner who joins in.** Plays evenings and weekends. Wants to see what the baby is into this week and what to grab, without signing in. (Founder confirmed.)
- **Lena, the value-conscious buyer.** Will buy a toy only if it is clearly worth it and quick. In v1 she gets only a short toy tip, with no shop link. (Founder confirmed.)

## Needs (all founder-approved)
1. One play idea in seconds when tired (high)
2. Match ideas to what the baby does, not just age in months (high)
3. Spot milestones without a clinical checklist (high)
4. Ideas that use everyday objects at home (high)
5. Feel confident the baby's needs are met now (high)
6. A fast way to buy one good toy when worthwhile (medium; v1 is a tip only)
7. Share what the baby is into with the partner (medium)

## Scope for v1 (build exactly what the prototype in /prototype shows)
- **Welcome:** one tap on Start, no sign-up. The app remembers the baby on this phone.
- **Home:** one big button that starts the 30-second flow.
- **What is the baby doing?:** skills common around the baby's age are shown first. After each tap, later skills are suggested and skills the baby has clearly moved past are hidden. For example, if "walks" is tapped, "crawls" is not asked. About 8-10 skills are visible at a time.
- **Your idea:** one idea using everyday objects, with simple drawn steps (illustrations), a "Show me another" button and "Worked" / "Didn't work" buttons.
- **Another idea:** a second idea, with a short toy tip that has no shop link and no buy button.
- **Nice, noted:** confirms the idea worked and shows a calm, no-score note about what the baby is working on.
- **Share with Jonas:** Mara copies a private link. A preview shows what Jonas sees: current skills and the latest idea, with no sign-in.
- **New phone:** a private "restore link" lets Mara open her baby's profile on another phone.
- **Content:** 30-40 hand-written ideas for 6-12 months, each with an everyday-objects list, 2-4 steps and an illustration.
- **Installable:** the app can be added to the phone's home screen.

## Out of scope for v1
- Toy shopping, shop links and same-day delivery (test the need first with the toy tip)
- Medical advice, developmental screening or any diagnosis
- Babies under 6 or over 12 months
- Photo or video tracking
- Social feed, community, sharing with other parents
- Native App Store or Google Play apps
- Sign-in with email or social accounts
- Analytics, error-monitoring services and any extra AI provider
- Custom domain (skipped for v1; the app lives on the free Vercel address)

## Principles
- One answer, not a list. Fewer than 4 taps from opening to idea.
- Calm tone. No scores, no comparing to other babies, no "behind" or "ahead".
- Plain, short words. No medical claims. The note says every baby is different.
- Safety first: ideas are only shown if they have been checked (see Safety).

## Safety
Every idea has a status: draft or approved. Only approved ideas appear in the live app. The founder checks the ideas for safety (choking hazards, supervision, no small parts, no strings or bags near the face) before they are approved.

## Success metrics (from the problem definition)
- Idea in under 30 seconds from opening, tested with 5 parents
- At least 4 of 5 testers say the idea fit their baby's current stage
- At least 3 of 5 testers try the idea right away
- After one week, confidence score of 4 or higher out of 5
- At least 2 parents use it 3 or more times in a week
- At least 1 in 3 invited partners open it on their own
These are measured by testing with real parents. The app has no analytics. It stores only the "worked / didn't work" taps and the skills.

## Assumptions to validate
- Parents prefer a single suggestion over a short list.
- Tapping what the baby does is quick enough for a tired parent.
- The problem is mild (a few times a week), so people may not return often.
- Parents will trust ideas from a new product.
- The partner will really open the shared link.
- "My baby is not typical" is common, not just the founder's case.

## User stories
- As Mara, I open the app and tap one big button, so I get an idea without thinking.
- As Mara, I tap what my baby does now, so ideas fit my baby and not just the age.
- As Mara, I see only the skills that make sense, so I'm not asked if the baby crawls when she already walks.
- As Mara, I see the objects I need and a drawing of what to do, so I can start right away.
- As Mara, I tap "Show me another" when the idea doesn't suit, so I'm not stuck.
- As Mara, I tap "Worked" or "Didn't work", so the next ideas fit better.
- As Mara, I read a calm note on what my baby is working on, so I feel confident.
- As Mara, I copy a private link for Jonas, so he can see what the baby is into.
- As Jonas, I open the link with no sign-in and see current skills and the latest idea.
- As Mara, I use a restore link on a new phone, so I keep my baby's profile.
- As Lena, I see a short toy tip next to an idea, so I know what might be worth buying later.