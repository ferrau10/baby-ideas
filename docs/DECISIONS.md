# Decisions

Choices made by the founder while designing this product, with the options that were considered.

## Decided

### Persona "Mara, the tired co-parent": is it right?
- Stage: Empathize · chosen in the studio
- **Decision:** Approved (2026-12-15)

### Persona "Jonas, the partner who joins in": is it right?
- Stage: Empathize · chosen in the studio
- **Decision:** Approved (2026-12-15)

### Persona "Lena, the value-conscious buyer": is it right?
- Stage: Empathize · chosen in the studio
- **Decision:** Approved (2026-12-15)

### Need "needs a way to get one play idea in seconds when tired": is it right?
- Stage: Empathize · chosen in the studio
- **Decision:** Approved (2026-12-15)

### Need "needs a way to match ideas to what her baby is doing, not just the age in months": is it right?
- Stage: Empathize · chosen in the studio
- **Decision:** Approved (2026-12-15)

### Need "needs a way to spot milestones without a clinical checklist": is it right?
- Stage: Empathize · chosen in the studio
- **Decision:** Approved (2026-12-15)

### Need "needs ideas that use everyday objects at home": is it right?
- Stage: Empathize · chosen in the studio
- **Decision:** Approved (2026-12-15)

### Need "needs a fast way to buy one good toy when worthwhile": is it right?
- Stage: Empathize · chosen in the studio
- **Decision:** Approved (2026-12-15)

### Need "needs a way to share what the baby is into with her partner": is it right?
- Stage: Empathize · chosen in the studio
- **Decision:** Approved (2026-12-15)

### Need "needs a way to feel confident she is meeting her baby's needs now": is it right?
- Stage: Empathize · chosen in the studio
- **Decision:** Approved (2026-12-15)

### Which concept should we prototype?
- Stage: Ideate · chosen in the studio
- Options: One-tap play idea / Describe baby, get an idea
- **Decision:** One-tap play idea (2026-12-15)

### The Go-Live Plan changes the product. Update the prototype first?
- Stage: Go-Live Plan · chosen in the studio
- Context: There is no sign-up or login screen: a parent taps Start and the app remembers Emil on that phone. Jonas opens a private link and sees Emil's skills and the latest idea without signing in or creating an account. The 'toy that would help' tip is only a short suggestion, with no shop link or buy button.
- Options: Update the prototype / Keep the original
- **Decision:** Update the prototype (2026-12-15)

### Which service for "Put the app online so you can open it from your phone" (hosting)?
- Stage: Go-Live Plan · chosen in the studio
- Context: The Home, skills, idea and partner screens all need a web address that works on a phone, and that you can add to the home screen like an app.
- Options: Vercel / Netlify / Cloudflare Pages
- **Decision:** Vercel (2026-12-15)

### Which service for "Save Emil's skills, the 30-40 play ideas and 'worked / didn't work' taps" (database)?
- Stage: Go-Live Plan · chosen in the studio
- Context: The 'What is Emil doing?' screen must remember the skills tapped. The 'Your idea' screen must pick from your hand-written ideas and remember what worked, so ideas get better fitted.
- Options: Supabase / Firebase (Google) / Airtable
- **Decision:** Supabase (2026-12-15)

### Which service for "Keep Emil's profile private and give Jonas his own view link" (auth)?
- Stage: Go-Live Plan · chosen in the studio
- Context: The partner screen shows Emil's current skills and the latest idea, but only to people with the private link. Baby details should not be public.
- Options: Supabase (private share link, no sign-in) / Supabase (email sign-in with one-time codes) / Simple shared PIN on top of the private link (Supabase)
- **Decision:** Supabase (private share link, no sign-in) (2026-12-15)

### Which service for "Give the app a simple web address" (domain)?
- Stage: Go-Live Plan · chosen in the studio
- Context: Parents need an address to open and share with a partner. A free address is fine for the first 5 testers; a custom one can come later.
- Options: Vercel free address (.vercel.app) / Custom domain bought through Vercel / Domain from a separate registrar (e.g. Namecheap, Cloudflare) / Skip for v1
- **Decision:** Skip for v1 (2026-12-15)

### Review all screens before building?
- Stage: Build & Launch · chosen in the studio
- Options: Use these screens / Build from the prototype as is
- **Decision:** Build from the prototype as is (2026-12-15)

### What if Mara opens the app on a new phone?
- Stage: Build & Launch · raised by AI
- Context: With no sign-in, Emil's profile lives only on the phone where Mara tapped Start. If she changes phone or clears the browser, it would be lost. This affects the profile and share screens.
- Options: Accept it for v1 / Private 'restore link' / Let Jonas's link be a co-parent link
- Recommendation: Pick the private restore link: it keeps 'no sign-in' and protects Emil's profile with little extra work.
- **Decision:** Private 'restore link' (2026-12-15)

## No longer relevant

Kept for the record; these no longer apply.

### Where should parents get their one idea?
- Stage: Define · raised by AI
- Context: This sets how fast the idea arrives and what we build first. You haven't said where you'd want to open it, and a tired parent needs the fewest steps.
- Options: Web page on the phone / WhatsApp bot / Telegram bot / Daily email
- Recommendation: Start with the web page: it's the fastest to build, needs no approval, and lets a parent tap what the baby is doing.
- **Decision:** _open_
- **No longer relevant:** Answered by your chosen concept: an installable web app (marked by Claude, 2026-12-15)

### Do you want to buy your own web address now?
- Stage: Go-Live Plan · raised by AI
- Context: Vercel gives the app a free address (like emil-play.vercel.app). A custom address looks nicer and is easier to share, but it costs money each year and is one more thing to set up. It affects how parents and partners find the app.
- Options: Free address for now / Buy a custom address now
- Recommendation: Use the free address for the 5-parent test and buy a custom one once parents keep using it.
- **Decision:** _open_
- **No longer relevant:** Your locked plan has no own domain for v1: the host's free address is used. (marked by the founder, 2026-12-15)
