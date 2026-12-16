# Mountline design audit

Date: Dec 16, 2026. Commit audited: `29028d1` (main, after PR #19).
Method: a local clone in `/workspace/design-system/repo`, run with `next dev` and `DEMO_PORTAL_FIXTURE=1`. Playwright and headless Chrome captured full-page screenshots at 390, 768, 1280 and 1440, in light and dark (`reducedMotion: reduce`). I also ran a computed-style pass for type sizes, contrast and tap targets, and read the code.
Screenshots: `/workspace/design-system/screens/{public,owner,admin}/<view>-<width>-<theme>.png` (176 files). Contact sheets used for review: `/workspace/design-system/sheets/`.

What I couldn't render locally: `/id`, `/team/receptionist` and `/event` return 500 without Clerk keys. `/work/*` hits a build error (see Constraints). The invite landing `/o/[slug]/i/[token]` showed not-found in fixture mode after the first exchange, because the token is single-use. `/demo/[id]/owner` showed not-found. I audited these from code.

---

## Verdict

The brand assets are good: the ridge mark, the violet and burgundy liquid, black and white following the device, and Sam green kept for live status. Everything built on top of them is improvised. The Dec 15 "surface" pass changed the paint but not the structure. It put a gradient and Geist on top of the same section-per-idea marketing layout and the same six-tab demo portal. It never defined a type scale, a spacing scale, primitives, or a copy standard. That's why it still reads as vibe-coded, and that's partly my fault, because I approved it.

The numbers back this up. In 9 CSS files (6,718 lines) there are:

| What | Distinct values in use |
|---|---|
| Font sizes | **53** (including 0.52rem, 0.54rem, 0.58rem … 13.5px, 14.5px, 11.5px !important, and 12 different `clamp()`s) |
| Border radii | **38** (2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 16, 18, 20, 24, 26, 28, 40, 49, 60px, 999px, 9999px, a blob shape …) |
| Color literals | **339** |
| Line heights | 22 |
| Letter-spacing values | 34 (plus Tailwind `tracking-[0.2em/0.25em/0.3em]` uppercase eyebrows in 60+ places) |
| Spacing values (padding, margin, gap) | 233 |
| Box shadows | 45 |
| Width breakpoints | 12 |
| Durations / easing curves | 55 / 14 |
| Inline `style={{}}` | 43 |
| shadcn `components/ui/*` files | 57, imported by exactly **1** file (`app/layout.tsx`) |

There are three parallel token sets: `marketing.css` (`--head`, `--brand`, `--ink-*`), `surface.css` (`--bg`, `--muted`, `--btn`), and `site.css` `--id-*` (`/id` only). On top of that, `owner.css` and `demo.css` each have their own palette. Four typefaces load on public pages: Geist, Geist Mono, Figtree (headings and the wordmark) and Fraunces (example mockups and italic accent words).

---

## Public site

### Home `/`
Screens: `screens/public/home-{390,768,1280,1440}-{light,dark}.png` (7,066px tall at 390)

- **There's no single primary action.** The hero has "Hear Sam" and "See websites". The Sam section has "Hear Sam" and "Try Sam free". The close has "Try Sam free" and "See websites". The header has "Hear Sam". That's three different primary labels on one page, and none of them is "talk to me about my business", even though that's what two of the three services need.
- **The hero lead repeats the section headlines word for word.** The lead is "Websites that feel like you. Google listings people actually find. And Sam, who picks up when you can't." The sections below are titled "Websites that feel like *you.*", "Google listings people actually *find.*" and "Sam answers when you *can't.*" The page says everything twice.
- **Italic accent words are a tic.** "Get *chosen.*", "You're *great* at what you do.", "feel like *you.*", "actually *find.*", "when you *can't.*", "easy to *find.*" Six headlines use the same trick. It's the most recognizable vibe-coded pattern on the site.
- **"You're great at what you do." is a decorative section.** It's a styled table of six invented businesses (Lumen Hair Studio, Ridgeline Auto, Maple Street Dental …) with status words like "Walk-in waiting" and "Phone ringing". It demonstrates nothing, and it reads like a customer list, which is a soft fabrication even with the small "Example local businesses" label.
- **The demo disclaimer appears twice on the page**, in the hero and the Sam section ("Call Sam at (817) 482-0677 and talk like a customer would. Sam works for North Texas Air, a pretend heating and air company…"). Both times it's 13px gray text, so it's present but unreadable. The disclosure is necessary. It belongs once, right next to the number, at body size.
- **There are two example-call cards** (the hero transcript and "New request for Northgate Builders"), in two different example businesses (North Texas Air and Northgate Builders). Separately, the websites mockups use a third example business (Oak & Ember). Three fictional businesses on one page is noise.
- **"Practical tech, built right here in Keller"** is decoration: ZIP codes in mono next to six towns, plus a coordinate string `32.9346° N · 97.2517° W`. "Practical tech" is filler, and the coordinates mean nothing to a dentist.
- **The founder section** stacks "Hey, I'm Luke!", three long paragraphs, and a name block floating far right with nothing beside it at 1280 and up (`home-1440-light.png`, right column).
- **The closing "A Keller business, easy to find."** is a fourth headline idea, and it doesn't match "Get found. Get chosen."
- **The hero at 390** pushes the example card below the fold behind 4 lines of lead, two buttons and a 5-line gray disclaimer. The first thing a phone user sees is gray small print.
- Leftover code paths: `announce.tsx`, `what-i-do.tsx`, `how-it-works.tsx`, `pricing.tsx` and `faq.tsx` are unused or partially used. `REBRAND_NOTICE_UNTIL` and the rebrand notice are still in content.

### Sam `/receptionist`
Screens: `screens/public/receptionist-*.png` (5,828px at 390)

- **"Early access" appears 4 times as an eyebrow**, above the hero, "How it works", "Trying Sam" and the form. Repeating it doesn't add information.
- **The example call appears twice**: a hero card, then "Here's the idea" with the same three lines.
- **The demo note appears in three variants** (`sam.note`, `sam.pageNote`, the FAQ answer), plus "The demo is voice only."
- **The form's privacy line prints a raw path:** "…Nothing starts automatically. Privacy note: /privacy." The FAQ does the same: "Details are on the privacy page (/privacy)."
- **There are 10 FAQs**, and several restate the page ("Is it really free?", "How do we get started?").
- Headings like "Here's the idea" and "Trying Sam, step by step" are conversational filler.
- **The honest bit is buried:** "What Sam doesn't do yet: book jobs, quote prices, or take payments" sits in 14px gray, halfway down. It's a trust asset and should be a first-class section.
- The `<select>`s and inputs measure 26px tall at 390 (`INPUT 233x26`), well under 44px.

### Websites `/websites`
Screens: `screens/public/websites-*.png` (7,556px at 390, the longest page)

- **The page sells four services under a "Websites" title.** It covers websites, Google listings, Facebook and Instagram ads, and the AI receptionist.
- **"Example projects" is four fake case studies** about Oak & Ember ("Wrote the copy with Dana so it sounds like the bakery", "Message from Dana"), each written as if it happened, with a "This is an example project, not a real client." footnote. The structure is a testimonial in disguise. Meanwhile, Luke's real concept sites (barber, dog grooming, restaurant, auto detailing, church, commercial cleaning) are only on `/luke`.
- The H1 is "A website that does your business justice." and the closing headline repeats the same line. "What I do" sits in a left column next to "Example projects", two headlines side by side with no hierarchy between them.
- The pricing block (Website from $230, Google listing $100, Ads $150/month) is the only place prices appear. Fine for marketing, but it needs a decision (see Open questions).
- There are 8 FAQs, with exclamation-mark tone ("Nope!", "Definitely!", "Yes!").

### Contact `/contact`
Screens: `screens/public/contact-*.png`

- **It's a Sam-only form presented as general contact.** The hero says "Trying Sam, or need a website or a Google listing? Send a note." The form below asks for a "Trade" from an HVAC/plumbing/roofing list, and the button says "Try Sam free". Website and listing inquiries are told "For websites or Google listings, you can email me directly. No form needed." **This is the directive's contact requirement, and it fails today.**
- The page ends with a lone "Hear Sam" button under the email address. That's a second, unrelated action.
- The kicker "Keller · Southlake · DFW" is metadata posing as a heading.

### Founder card `/luke`
Screens: `screens/public/luke-*.png`

- It works as a phone card (QR use case). At 1280 and 1440 it's a 390px column in an empty page.
- There are 8 actions and sections: Call Sam, Email, Visit site, Save contact, services, "I think I can help", concept sites, "A good fit". The primary action for someone who scanned a card should be **Save contact**, but it's fourth.
- The concept-site list is the best real proof of work on the whole site, and it's hidden here.
- "Scanned my card? Nice to meet you." and "Built by a local, for locals." are slogans, not information.

### Privacy, 404, opt-out
- `/privacy`: the content is good and plain. The structure is "label: sentence" pairs set as headings plus gray body. It needs a definition-list pattern, and the email address should be a link.
- 404 and `/inquiry/stop/[token]`: a full gradient wash on an error page. The gradient should mark brand moments, not dead ends.

### Header and footer
- Nav: Sam, Websites, About (an anchor), Contact, plus a "Hear Sam" pill. At 390 the pill measures 91×36 and the wordmark link 112×23. Footer links are 21px tall. **10 of the tap targets on the home page are under 44px.**
- The footer says "Client login" and points to `/id`. Owners never use `/id` (they use invite links and `/o/[slug]`), and AGENTS.md says not to call team tools "client login".
- "Oak & Ember is an example business." sits in every footer.

---

## Client app (owner/demo portal) `/o/[slug]`
Screens: `screens/owner/{passcode,onboarding,tab-home,tab-calls,tab-messages,tab-receptionist,sam-section,tab-support,tab-account}-*.png`

The sign-in and passcode screen (`passcode-390-dark.png`) is the strongest screen in the product and should be kept. Everything after it fails the directive's four questions.

- **Is my receptionist active?** It isn't stated anywhere on Home. There's a live-call card when a call is in progress. Otherwise the answer is a toggle hidden on the "Sam" tab, labeled "Sam is answering" with the subline "On a real trial, you just turn off call forwarding." That subline is internal.
- **Who called?** Home shows "Recent", but Calls is titled **"This line"** (internal jargon), and real calls are mixed with fixture calls carrying a tiny "Sample" tag.
- **What needs attention?** That lives on a separate tab called "Leads", whose eyebrow says "Messages" and whose title says "To call back". That's three names for one concept. Its subline, "Sam doesn't text. Callbacks from this line are here.", explains a limitation instead of the content.
- **How do I manage my receptionist?** That's the "Sam" tab, eyebrow "Receptionist", with the subline "Changes here are what the next call to the demo line hears." That's both internal ("demo line") and ungrammatical.
- **Decorative analytics.** A 2×2 stat grid sits on a tinted card: "Calls answered 1", "Missed calls saved 0", "After hours 0", "Average length 2:56". Under it is a 7-bar "Last 7 days" chart. "Missed calls saved" is a meaningless, vaguely promotional metric. With demo volume the grid shows mostly zeros.
- **Six tabs** (Home, Calls, Leads, Sam, Help, You) are text-only, 11px, with **64×31px targets**. Not iOS-like, and below 44px. Hours appear on both "Sam > Hours" and "You". Help is a top-level tab for something used rarely.
- **Every screen opens with a tiny gray eyebrow** ("Demo", "Calls", "Messages", "Receptionist", "Support", "Account") above the large title. It duplicates the selected tab and uses faint gray as hierarchy.
- **Mono for consumer data.** The call timer "0:52", the durations "1:26" and "`··0142`" are in Geist Mono. Owners aren't reading logs.
- **The pause sheet shows internal routing:** "Callers will hear the Mountline demo line." and "Callers will hear this shop again."
- **Settings copy is inconsistent and leaks internals:** "Saved for this shop. On this demo line Sam takes a message instead of placing the transfer." "Saved for this demo. Summaries stay in the app." "The next call on the demo line uses this voice." "He answers this demo line." / "He doesn't book…" (Sam is "he" here and "it" on the website).
- **Help tab:** the title is "Mountline", and the FAQ includes "Why isn't there a text?", with the answer "Texting waits on carrier registration." That's carrier-level detail.
- **You tab:** a progress bar "7 of 7 days · 1 of 60 min" with no meaning attached. When it's full, what happens?
- **Controls:** the save button is disabled-gray at rest with no indication of why. The switch target is 46×28. The textarea uses a resize handle. Inputs have `outline: none` on focus, with only a border change from 8% to 32% alpha. `owner.css` has **zero** `:focus-visible` rules (the browser default ring shows only by accident).
- **Contrast:** muted text `#737373` on the `#f5f5f5` grouped background measures **4.35:1** (fails AA at 13px). This affects every row subtitle on the Sam tab and the stat labels on Home. The disabled "Send" button is 2.38:1.
- **Desktop (1280+):** a left sidebar with the same six items and a 720px content column, with large empty areas. The "Sam answers calls and takes messages." footer in the sidebar is filler.
- **Onboarding:** "Hi Jordan / Meet Sam for Keller Family Dental." with four dots. A reasonable idea, but it renders above live content (the recent list is visible under the onboarding screen at 390, `onboarding-390-light.png`).

---

## Admin `/demo` (Clerk-gated, fixture-rendered)
Screens: `screens/admin/{demo-list,demo-detail,demo-new,demo-settings}-*.png`

The admin is the most disciplined surface (dark, Vercel-like, real tables), but it's a debugging tool, not a console:

- **The detail right rail stacks seven unrelated things:** Greeting, Brief ("Show full brief" shows the raw prompt), Demo line ("Take off the line"), Owner link (the full token URL printed in mono, with **Copy link, Share, Rotate link and Revoke side by side**), Owner notes, and "Call from this screen" with a QR code. Destructive actions sit next to copy actions.
- **"More" menu:** Duplicate, Reset, Archive and Delete exist, but the confirmation for Reset only says what's being reset, not what survives.
- **`/demo/settings` is an environment diagnostic** ("Retell API key · Missing", "Owner session secret", "Admin allowlist", "Demo storage", "Dial-in routing"). It's useful, but it isn't settings.
- **Nav is a breadcrumb only** (mountline / Demos / Shop). There's no way to see calls across businesses, who is on the demo line, or all active owner links without opening each shop.
- **Mobile:** `demo-detail-390` renders **460px wide** (horizontal overflow). "New demo" is one 2,172px form with no grouping beyond labels.
- Status dot colors (green, orange, gray) on call rows aren't defined anywhere and mean different things on different screens.
- Admin and team pages still use Figtree for headings.

## Team portal and `/work` (lower priority)
- `/team/receptionist` (owner, staff) and `components/receptionist-portal/*` use a third visual language (`.mk-portal`, `.pt-*`, `.ip-*` iPhone mockups in `marketing.css`). It's Clerk-gated, so I audited it from code only. It should adopt tokens in Phase 3, with no IA change for now.
- `/work/*` holds 8 industry concept demos (barber-shop, restaurant …) built on framer-motion. **They fail to compile on a fresh install:** `framer-motion@12.23.26` is pinned while `motion@^12.42` resolves a newer `motion-dom` ("Export activeAnimations doesn't exist"). The `/luke` card links to separate `*.mountline.dev` concept sites instead. Recommendation: confirm whether `/work` is still linked anywhere. If not, delete it in Phase 2 (pending Luke's OK). If yes, fix the pin.
- `/event` is a liquid-canvas show with an operator panel. Out of scope; leave it alone.

---

## Accessibility summary
- Text under 13px is used for meaning: tab labels at 11px, mono labels at 12px, Tailwind `text-[10px]` and `text-[8px]`.
- AA failures measured: muted on grouped surface 4.35:1, card labels on the tinted hero card 4.40:1, the disabled Send button 2.38:1. Input borders at 8% alpha are about 1.2:1 (fails WCAG 1.4.11 non-text contrast).
- Tap targets under 44px: 10 on home, 13 on `/receptionist`, all six owner tabs (64×31), the owner switch (46×28) and the form fields (26px tall).
- Focus: no designed focus-visible ring anywhere in the owner app. Marketing has 5 rules, admin 1.
- Motion: scroll reveals (`reveal-observer.tsx`, `.ml-rise`) hide content until it's in view, and aurora drift runs 28–40s loops. Reduced motion is handled for the aurora and most reveals. It should stay that way.
- Every page has a skip link. That's good, keep it.

---

## Functional capabilities and constraints (must be preserved)

**Owner access (no Clerk for owners)**
- Passcode login: `submitOwnerPasscode` (`app/o/actions.ts`) sets an HMAC-signed `ml_owner` cookie scoped per slug (`lib/demo/owner-access.ts`, `owner-session.ts`), with hashed client IPs.
- One-tap invite links: `/o/[slug]/i/[token]` → `exchangeOwnerInvite`. Tokens are single-use, expire after 7 days, and have an OG preview card (`opengraph-image.tsx`, theme color `#120814`).
- Sign out (`signOutOwner`), PWA manifest, icon and splash (`app/o/[slug]/{manifest.webmanifest,icon,splash}`), and the add-to-home-screen hint (`ml-a2hs-dismissed`).
- Onboarding state (`ml-owner-onboarded:<slug>` plus `completeOwnerIntro`).
- Tenant isolation: every owner action re-checks the cookie slug against the requested slug (`openOwner`, `isOwnerSlug`). **Don't change this.**

**Owner features**
- `saveOwnerReceptionist`: greeting tail, spoken name, hours, FAQs, services, personality, voice, after-hours mode, transfer number, notify email and summaries. **These feed the demo phone line** through `lib/demo/prompt.ts` (`buildDemoBrief`) and `lib/demo/retell.ts`. The fixed disclosure sentence ("Hi, this is Sam, an AI receptionist… This call is recorded.") is not editable (`lib/demo/disclosure.ts`). Keep it that way.
- `setOwnerPause`, `setOwnerLead` (mark done), `sendOwnerSupport` (notes to Mountline, emailed through `support-mail.ts`).
- Calls feed: real Retell calls (`listProfileCalls`) merged with `sampleCalls` fixtures (`lib/demo/sample-data.ts`). The live-call indicator comes from `activeCall`, and the trial window and minutes from `daysRemaining` and `minutesUsed` (7 days, 60 minutes).

**Admin (`/demo`)**
- Clerk plus `MOUNTLINE_ADMIN_CLERK_USER_ID` plus a `team_members` role of admin (`lib/demo/admin-gate.ts`, `proxy.ts`), with no-store and noindex headers.
- Actions: create, save, duplicate, archive, reset and delete a demo. Put a shop on the demo line (one shop at a time, a 7-day line window from `lib/demo/line.ts`). Share, rotate and revoke owner links (shown once with their code). Dial-in routing (`activateDialIn`). Browser web call (`startDemoCall` and `finishDemoCall`). **Never touch the public Sam agent.**

**Integrations**
- Retell webhooks: `app/api/retell/events`, `app/api/retell/inbound`, `app/api/receptionist/demo-call`. Don't touch them.
- Inquiries: `app/actions/submit-sam-request.ts` → `lib/leads` `handleSamRequest` (rate limit, Purelymail SMTP to hello@, an acknowledgment email from `samAcknowledgment`), `app/api/inquiries/opt-out` plus `/inquiry/stop/[token]`, `app/api/cron/inquiry-email`, and `app/api/webhooks/resend`.
- Clerk for `/id`, `/demo` and `/team`. Supabase through server-only service clients. Sentry. Vercel Analytics (cookieless, described on `/privacy`).

**Content rules already in AGENTS.md** (still valid): public pages are first person as Luke; age and Keller are fine; no school or summer framing; team and demo copy uses "we"; no fake clients, metrics or testimonials; the copy source is `content/site.ts`. **AGENTS.md is now stale and self-contradicting:** it says "Do not redesign the whole site", "Public pages follow docs/design/ (light only…)" and "Remove unclear stats like 0 and 100%", while the owner app shows "0" stats. Phase 1 must rewrite it.

**Repo hygiene that affects the build**
- `npm ci` fails (package-lock is out of sync). There's both a `pnpm-lock.yaml` and a `package-lock.json`, and `@emotion/is-prop-valid` is pinned to "latest".
- `framer-motion` and `motion` are out of sync (breaks `/work` on fresh installs).
- Root has 9 stray PNGs and 8 planning markdown files (NORTHLINE_HANDOFF, SIGNAL…). Not urgent, but agents read them as context.
