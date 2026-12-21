# Product Marketing Context

**Document version:** v1
**Last updated:** 2026-12-21

## Product Overview
**One-liner:** Anonymous campus feed for USTED students.
**What it does:** UsteDev is a campus-wide, anonymous-by-default feed for students at USTED (AAMUSTED), Kumasi, Ghana. Students post gists, questions and polls under a random food alias (e.g. Anonymous Kenkey) — their name is never shown to other students — while projects are always shared under real usernames. Includes communities, threaded comments with back-and-forth bot conversations, collab tasks, projects directory, PWA + Android app.
**Product category:** Campus social / student community platform
**Product type:** Consumer web app (Next.js PWA + Android APK); browser never queries the database directly — all data via server API routes.
**Business model:** Free. No pricing, no ads, no paid tier currently. Independent and student-led; explicitly **not affiliated with USTED/AAMUSTED** (footer disclaimer on every page).

## Target Audience
**Target companies:** N/A (consumer).
**Decision-makers:** N/A. The “buyer” is the individual student deciding to join and post.
**Primary use case:** Say the thing you cannot say in the class WhatsApp group — complaints, questions, confessions, campus gist — without your name attached, and get real replies from fellow students.
**Jobs to be done:**
- Vent/ask honestly without reputational risk (anonymous posting)
- Get answers and campus intel fast (questions, polls, comments)
- Get credit and collaborators for things you build (named projects)
**Use cases:**
- First-year confused by admin/portal/hostel life, asks anonymously
- Student vents about SRC, fees, timetable, lecturers' systems — about *things, not people* (community rules)
- Developer ships a project, posts it under their name, finds collaborators

## Personas
| Persona | Cares about | Challenge | Value we promise |
|---------|-------------|-----------|------------------|
| The quiet fresher | Fitting in, not looking dumb | Doesn't know how campus admin/life works | Ask anonymously; name never shown |
| The fed-up senior | Being heard | Group chats are performative; complaints go nowhere | Honest gist feed + replies that actually come back |
| The student builder | Credit + collaborators | Projects get buried in WhatsApp/Telegram | Named projects, repo links, collab board |
| The lurker | Reading campus truth | Will read everything, post nothing | Safe anonymous first post; conversations that reply to you |

## Problems & Pain Points
**Core problem:** On a campus where everyone is identifiable, students self-censor — real questions and criticisms never get asked, and weak projects never get collaborators.
**Why alternatives fall short:**
- Class WhatsApp groups: identifiable, noisy, performative; questions get lost.
- Global platforms (Reddit/X/TikTok): not campus-specific, no density of USTED students, names attached.
- Official channels: top-down, slow, unsafe for criticism.
**What it costs them:** Unanswered questions, unspoken frustrations, projects built alone.
**Emotional tension:** Fear of being recognised ("will people know it was me?"), fear of asking a "dumb" question in front of the class.

## Competitive Landscape
**Direct:** None at campus scale yet — first mover for USTED specifically. (Founder's other campus products exist separately: USTED NAV maps, GhostTag.)
**Secondary:** Class/department WhatsApp & Telegram groups — identifiable and ephemeral.
**Indirect:** X/TikTok/Reddit campus confession pages — public, name-attached accounts, no project/collab infrastructure.

## Differentiation
**Key differentiators:**
- Anonymous by default with **crypto-random per-thread food aliases** (Anonymous Kenkey, Anonymous Jollof…) — stable within a thread, different across threads, never derived from your account ID.
- **Sealed authorship:** anonymous author identity lives only in server-only sealed tables; never exposed via APIs, page source, search, share/OG data or admin screens. Unsealing is terminal-only with a written reason + audit log.
- Projects are always **named** — builders get credit; askers/venters stay protected.
- **Comment bots that converse:** labelled-Team assisted posts plus anonymous comment bots that reply back-and-forth (paced, capped, logged) so early threads don't die unanswered while the founding cohort grows.
**How we do it differently:** Identity is a product feature, engineered at the data layer — not a display setting.
**Why that's better:** Students can be honest *and* builders can be credited, in the same product.
**Why customers choose us:** It's the only USTED-only space where your name is never shown unless you choose it.

## Objections
| Objection | Response |
|-----------|----------|
| "Is this an official USTED platform?" | No — independent, student-led community. Not affiliated with USTED/AAMUSTED (stated in the footer everywhere). |
| "Will people find out it was me?" | Your name is never shown to other students on anonymous posts. Aliases are random per thread and never derived from your account. Never claim "untraceable" — approved wording only. |
| "Is the feed just bots?" | Official Team posts are labelled UsteDev Team. The campus is in its founding-cohort phase: we recruit real USTED students class-by-class; Team-assisted activity keeps threads alive until density arrives. |
| "Why would I post instead of the WhatsApp group?" | In the group chat everyone can see it's you. Here, honest questions and criticism are safe — and projects still get your name on them. |

**Anti-persona:** People who want to name/shame individuals, post private information, or spam campus groups. Community rules: about things, not people.

## Switching Dynamics
**Push:** Self-censorship in identifiable group chats; unanswered questions; projects with no collaborators.
**Pull:** Safe anonymity with food aliases; replies that keep conversations going; named credit for projects.
**Habit:** WhatsApp groups are where everyone already is; asking there is instant (even if uncomfortable).
**Anxiety:** "Will anyone actually be there?" (cold-start), "Is it really anonymous?", "Is this official/safe with the university?"

## Customer Language
**How they describe the problem:**
- "Say what you can't say in the normal WhatsApp group chat." (site copy, from campus language)
- "What do you wish someone told you in level 100?"
- "LED screen Wahala" — "who um I to complain… VENTTTT"
**How they describe us:**
- "Say it. No name attached."
- "Your name is never shown to other users unless you choose it."
**Words to use:** gist, campus feed, Anonymous <food>, say it, no name attached, founding cohort, things not people.
**Words to avoid:** "untraceable" (never claim it), "official" (implies university affiliation), "confession page" (we're a feed + projects platform, not a confession meme page).
**Glossary:**
| Term | Meaning |
|------|---------|
| Gist | A post (campus tea/talk) — the default anonymous post type |
| Food alias | Random per-thread anonymous identity, e.g. Anonymous Kenkey |
| Sealed author | Server-only record linking anonymous content to an account; never rendered |
| Team | Labelled official UsteDev Team account for prompts/announcements |

## Brand Values
**1. Your name is never shown unless you choose it.**
You can say the honest thing without paying for it socially.
*Costs us:* Accountability is harder — moderation carries the sealed-unseal burden, and we refuse engagement bait that would expose posters.
**2. Things, not people.**
Criticise systems, prices, portals — never name individuals.
*Costs us:* The juiciest gossip stays unpublished, by design.
**3. Say "not affiliated" out loud.**
We never borrow the university's name or trust.
*Costs us:* No institutional endorsement, slower trust-building.
**4. Projects get names; gists don't.**
Builders deserve credit; askers deserve cover.
*Costs us:* Two identity systems to keep perfectly leak-proof — and we maintain both.

**Where each one is enforced:**
1. Sealed author tables (server-only), serializers strip author IDs, terminal-only unseal with audit log; images re-encoded to strip EXIF and stored under generated filenames.
2. Community rules + moderation queue (reports, auto-hide thresholds).
3. Public footer disclaimer: "UsteDev is an independent, student-led community. Not affiliated with USTED/AAMUSTED."
4. Projects force named posting in the composer/API; anonymous types default to aliases.

## Brand Voice
| Attribute | Means | Doesn't mean | Example line |
|-----------|-------|--------------|--------------|
| Plain, student-to-student | Texting-a-friend English; Ghanaian campus flavour used lightly | Corporate SaaS speak; forced pidgin caricature | "Say what you can't say in the normal WhatsApp group chat." |
| Protective | Reassures on safety in concrete terms | Hype or absolute guarantees | "Your name is never shown to other users unless you choose it." |
| Honest about limits | Says what's early, what's assisted, what's next | Fake traction or invented numbers | "You're all caught up" / labelled Team posts |
| Short | One line lands harder than a paragraph | Walls of feature text | "Say it. No name attached." |

**Tone by context:**
- Support: Calm, direct, fix-first; never blame the student.
- Launch: Proud but plain; invite harsh feedback, never beg for upvotes.
- Errors: Own it ("We broke something. It's on us.") + a real way forward.
- Sales: N/A (free).
- Social: Gist energy, light humour, no naming people.
**Terms we own:** Gist, food aliases, campus feed, "Say it. No name attached."
**Never use (and why):** "Untraceable/anonymous guaranteed" (false promise), "official" (affiliation confusion), "community members" jargon when "students" is clearer.

## Proof Points
**Metrics:** Not yet instrumented publicly — measure via PostHog + Founder Analytics (signups, first posts, replies, PH referral traffic). Do not invent numbers.
**Customers:** USTED (AAMUSTED) students, Kumasi. Founding cohort being recruited class-by-class.
**Testimonials:** None collected yet — collect verbatim quotes from early posters (with permission) post-launch.
**Value themes:**
| Theme | Proof |
|-------|-------|
| Honest posting happens here | Live feed: named gists/questions with food aliases getting real replies (e.g. LED screen thread, SRC pavilion thread) |
| Builders get credit | Projects directory with named authors, repo links, collab board |
| Launch-ready | Product Hunt launch scheduled Tue 2026-12-22 PT; PWA + Android app live |

## Goals
**Business goal:** A dense, honest USTED campus community where students post daily — density first, monetisation later (none planned yet).
**Conversion action:** First post (not just signup). Secondary: signup from Product Hunt / campus sharing.
**Current metrics:** Pre-launch baseline being established (Dec 2026). Track weekly: new signups, % posting within 7 days, posts with ≥1 reply, non-Team share of content.

## Paid Ads (optional)
None. No ad spend; growth is community/organic (campus groups, Product Hunt, referrals).

## Learnings
*Decisions and tested lessons. Newest first. Keep it to about 20 active entries.*
| Date | Learning | Evidence | Applies to | Status |
|------|----------|----------|------------|--------|
| 2026-12-21 | Default feed sort must be Newest (pinned first): "Hot" buried fresh posts at score 0 | Founder report + fix deployed f7f1e8f | feed, onboarding | active |
| 2026-12-21 | Global bot pause silently blocked comment bots after their launch — per-system pauses now | bot_settings.paused=true found Dec 20; split into post/like/comment switches 74ed2e7 | bots, moderation | active |

## Changelog
*Newest first. One line per revision: what changed and why.*
- v1 (2026-12-21) — Initial context: campus-wide anonymous-by-default repositioning (post developer-only era), PH launch eve.
