# Research: Baby Ideas

## Problem
i never know how to play with baby, what is what they need right now, and I want to be able to interact based on milestone that they are showing and age. I want some easy ideas with everyday objects, maybe also i can buz a toy but it has to be really fast

## Personas
### Mara, the tired co-parent - Parent of a 9-month-old, shares care with a partner
Home during daytime awake windows, often tired. Her baby doesn't fit the 'typical 9-month-old' described in generic apps. She wants one idea now, not a full guide.

> I don't need to know everything, I just need an idea for right now.

**Goals:** Get one simple idea in under a minute; Feel sure she is giving her baby what it needs right now; Use things already at home, and only buy a toy if it can arrive fast

**Frustrations:** Google and Instagram give too many results and she gets lost; Baby apps feel generic and assume a 'normal' baby; Watching for milestones with no clear guide leaves her unsure

### Jonas, the partner who joins in - Second parent, plays in the evening or on weekends
Has less daily time with the baby, so he knows less about what the baby is into at the moment. He wants to join in without feeling clumsy.

> Tell me what she's into this week and what to grab.

**Goals:** Quickly learn what the baby is working on; Have a ready activity to do when he takes over; Share what worked with Mara

**Frustrations:** Doesn't know what the baby can do now compared with last week; Has to ask Mara for everything, or gets lost scrolling; Ideas that need setup are too much at the end of a work day

### Lena, the value-conscious buyer - Parent who will pay for a toy if it clearly helps
Happy to spend a little on a cheap toy that arrives same day, and sometimes more on something very valuable. Worried about buying junk that the baby ignores in two days.

> If it's worth buying, show me one, and I want it today.

**Goals:** Know whether a toy fits her baby's current stage; Get a fast buying option with no research; Avoid clutter and wasted money

**Frustrations:** Product lists are full of ads and lookalikes; Age labels on boxes don't match her baby; She can't tell a good toy from a gimmick

## Needs
- **[high]** needs a way to get one play idea in seconds when tired - _The pain is not too few ideas. It's too many, and the effort of choosing when she has no energy. Speed and a single answer matter more than variety._
- **[high]** needs a way to match ideas to what her baby is doing, not just the age in months - _She says her baby doesn't behave like a typical 9-month-old, so age-based apps fail her. What the baby does (sits, crawls, grabs, bangs) is the better signal._
- **[high]** needs a way to spot milestones without a clinical checklist - _She watches and guesses with no guide. She wants reassurance and a rough picture, not diagnosis or pressure to compare._
- **[high]** needs ideas that use everyday objects at home - _Ideas with zero setup and zero purchase remove friction exactly when energy is lowest._
- **[medium]** needs a fast way to buy one good toy when worthwhile - _Buying is welcome only when it is quick (same day) and clearly fits the baby's stage. It is a secondary path, not the main one._
- **[medium]** needs a way to share what the baby is into with her partner - _Care is shared, so knowledge about the baby's current stage is split and one parent becomes the 'expert'._
- **[high]** needs a way to feel confident she is meeting her baby's needs now - _The real outcome she named is confidence, not entertainment. Ideas are the means._

## Jobs to be done
- When my baby is awake at home and I'm tired and out of ideas, I want to get one simple thing to do right now, so I can play without scrolling or planning.
- When my baby does something new or unusual, I want to understand roughly what stage it points to, so I can feel confident I'm giving what they need.
- When I have a few minutes and only what's in the house, I want an idea using everyday objects, so I can play without buying or preparing anything.
- When I think a toy would really help my baby, I want a fast and trustworthy pick I can get today, so I don't waste time or money.
- When my partner takes over, I want them to know what the baby is into now, so we both play in a way that fits.

## Assumptions still to validate
- Parents prefer a single suggestion over a short list (untested; picked from our suggestion)
- Choosing what the baby is doing (rather than age only) is easy and quick for a tired parent
- The problem happens a few times a week and is mild; it may not be strong enough for people to open a new app regularly
- A parent would trust ideas from a new product over Instagram or a paediatric source
- Same-day toy buying is possible and wanted in the founder's area (unchecked)
- The partner will actually use it, not only the main caregiver
- Her baby being 'not typical' is common, not just her own case

## Point of view
A tired parent of a 6-12 month old needs a way to get one simple play idea for right now, matched to what their baby is actually doing, because age-based apps and endless search results leave them unsure and scrolling instead of playing.

## How might we
- How might we give a tired parent one play idea in under 30 seconds?
- How might we match ideas to what the baby does today (sits, crawls, grabs, bangs) instead of age in months?
- How might we turn everyday objects at home into play ideas with zero setup?
- How might we help a parent feel confident the baby is getting what they need without a clinical checklist?
- How might we let a partner see what the baby is into this week and what to grab?
- How might we offer one trusted same-day toy pick only when it clearly fits the baby's stage?

## Chosen concept: One-tap play idea
Tap what your baby does now and get one play idea using things at home.

Riskiest assumption: A tired parent will open a new app a few times a week and finish the skill tap in under 30 seconds.

## What DT Studio can build today (#217)
- Web apps people open in a browser (also installable on phones from the browser), built by DT Studio and hosted on the founder's own Vercel, with Supabase for data, sign-in and files.
- WhatsApp bots on Meta's WhatsApp Business Platform that answer people who message the bot's own number (Meta verifies the business first, which takes days).
- Chat bots on Telegram, Slack or Discord, and automations that connect tools the founder already uses.
- Calendar feeds and integrations people use inside apps they already have (a calendar subscription link, email digests), with a small web page to join; calendar apps refresh feeds on their own schedule (minutes to hours).
- Browser extensions the founder publishes in the Chrome Web Store (after Google's review).
Not yet:
- Native iPhone and Android apps in the App Store or Google Play: not yet; mobile apps are installable web apps for now (#180).
- Payments onboarding inside DT Studio: the founder signs up at Stripe themselves (D-029).
Known platform limits:
- A WhatsApp bot reading an ordinary group chat between friends: Meta's business platform is built for conversations with a business number; reading private groups is at best limited (uncertain: check Meta's current rules before building).
- Reading other websites' content (scraping): many sites forbid it in their terms; prefer official APIs, feeds or the user pasting a link.
- Personal data from other apps (Instagram, Facebook friends, contacts, private calendars): needs that platform's approval or the user's explicit export, and approval is often refused.
- Anything needing a platform's review (Meta business verification, app stores, Chrome Web Store, Google sign-in publishing): may be refused, and usually takes days.
- SMS and phone calls: need a paid provider (e.g. Twilio) and sometimes country registration.

## Test feedback
- v1 [usability/me] milestones should be based on age at first, and then new suggested onces based on what is already clicked. for example, if they can already walk, do not ask if they crawl
- v1 [usability/user-test] ideally there is a picture of what to do with it. Maybe a drawing is enough