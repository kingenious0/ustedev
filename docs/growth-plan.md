# UsteDev Growth Plan (post-launch, 30 days)

Context: `.agents/product-marketing.md`. Stage: founding cohort (0 → dense). Goal: real USTED students posting weekly — density before reach.

## Core loop

Student reads feed → sees honest gist with replies → posts anonymously → gets a reply (human or paced bot) → returns next day. Everything below feeds this loop; anything that doesn't is deferred.

## Founding cohort (weeks 1–2)

Manual, unscalable, deliberate (community-marketing playbook):
1. Recruit **20–50 founding members one by one**: class reps, SRC/tech-adjacent students, department WhatsApp admins, students already posting on the feed.
2. Ask each for exactly two things in week 1: **one honest gist/question** and ** inviting two classmates**. Personal DM > broadcast spam.
3. Seed rituals before opening wider: Friday Ship (what did you finish?), Sunday Roast/Reset (one campus thing to fix) — both already exist as Team anchors; keep them weekly without fail.
4. Reply to every early post personally (founder + Team). Early posters who get a reply become repeat posters.

## Activation: lurker → first poster (onboarding/signup skills)

- The conversion that matters is **first post**, not signup. Measure: % of new signups posting within 7 days (Founder Analytics + PostHog).
- Quick wins to test next (in order):
  1. After signup, land new users on a **composer-first** screen with 3 tappable prompt starters (“What do you wish someone told you in level 100?”, “Unpopular hostel food opinion?”, “Ask the campus anything”) instead of a passive feed.
  2. One-tap anonymous toggle clarity: keep the “Your name is never shown…” line next to Post — it already exists; A/B the wording.
  3. Welcome modal (new members) → change CTA from “Got it” to “Post your first gist”.
- Signup friction audit: Google/GitHub first, email behind “Use email instead” (already shipped). Watch drop-off per method in PostHog before adding steps.

## Weekly rituals calendar

| Day | Ritual | Channel |
|---|---|---|
| Monday | “Weekend gist recap” Team post (best anonymous threads) | Feed |
| Wednesday | Question of the day (poll or question post) | Feed |
| Friday | Friday Ship — what did you finish this week? | Feed + /projects |
| Sunday | Sunday Reset — one campus thing to fix | Feed |

Rituals create habit; never miss two in a row.

## Referrals (campus loop)

- Shareable post links already carry OG previews — push students to share *posts* (not the homepage) into WhatsApp groups; a funny gist travels further than an app pitch.
- Next iteration: personal invite link in profile (“Invite a classmate”) with a soft reward (flair badge / founding-member badge), tracked per inviter. No cash rewards — status fits campus.
- Ambassador micro-program: 5–10 power posters get early feature access + direct line to founder. Recognise publicly (named projects, shout-outs), never pay for posts.

## Discovery (seo-audit / ai-seo skills)

Done Dec 21: `robots.txt` (private routes disallowed), dynamic `sitemap.xml` (posts/communities/profiles), `public/llms.txt`.
Next: JSON-LD (WebSite + Organization) in root layout; ensure every post page has unique title/meta (check `/post/[id]` metadata generation); earn links from USTED student/tech blogs and directories (Product Hunt launch Dec 22 is the first).

## Health metrics (weekly, 15-min review)

- New signups; **% posting within 7 days** (target >25%)
- DAU-ish: unique posters per week (target: growing 4 straight weeks)
- % of posts with ≥1 reply within 24h (target >70%)
- Non-Team share of new posts/comments (target >60% by week 4 — bots are scaffolding, not the building)
- PH launch day: referrer visitors → signups → first posts (UTM campaign `ustedev-launch-2026-12-22`)

Warning signs: Team/bot content >70% (recruit harder), questions unanswered >24h (prompt Team/invite power users), same 5 voices dominate (rotate prompts to new classes/departments).

## 30-day sequence

- **Week 1 (launch):** PH day execution (launch-day-kit), DM founding cohort, first referral pushes.
- **Week 2:** Rituals cadence starts; ship activation quick-win #1 (composer-first prompts) behind measurement.
- **Week 3:** Ambassador 5–10 identified from power posters; JSON-LD + post-page metadata pass.
- **Week 4:** Review metrics; double down on the channel that produced posters (not just signups); publish a public “what we learned launching” post and credit early students by name (projects) / alias (gists).
