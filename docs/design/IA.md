# Information architecture

Copy below is proposed final copy, ready for `content/site.ts`. Marketing pages speak as Luke (first person). The client app and admin say "we" for Mountline. Lines marked **[Luke]** need his decision (see BRIEF.md, Open questions).

---

## A. Marketing site

### Global
- **Nav** (left to right): Mountline wordmark → `/` · Sam → `/receptionist` · Websites → `/websites` · About → `/#about` · **Contact** (secondary button, the same on every page). On mobile: the wordmark, plus a "Menu" button that opens a full-height sheet with the same four links as 56px rows, then the demo number.
- The nav doesn't carry each page's primary action. That lives in the hero, which keeps the nav identical everywhere.
- **Footer:** two rows. Row 1: wordmark · "Websites, Google listings and Sam for local businesses in Keller, Texas." Row 2: Sam · Websites · Contact · Privacy · Client sign-in **[Luke: where should this go?]** · hello@mountline.dev · © 2026 Mountline. The Oak & Ember line is gone (no mockups left).
- **Removed globally:** the announcement bar, the rebrand notice, the "Hear Sam" header pill, the Oak & Ember disclaimer, and scroll reveals.

### Page list

| Page | Purpose | Single primary action |
|---|---|---|
| `/` | What Mountline offers, who it's for, how to start | **Talk to Luke** → `/contact` |
| `/receptionist` | Explain Sam honestly and get trial requests | **Request a trial** → `#trial` (form on page) |
| `/websites` | Websites and Google listings, with real work | **Talk to Luke about a website** → `/contact?interest=website` |
| `/contact` | One form for every service | **Send** |
| `/luke` | The business-card landing (QR) | **Save contact** (vCard) |
| `/privacy` | Plain-language privacy | none (a link back home) |
| `/id` | Mountline ID sign-in (Clerk) | **Continue** |
| 404 / `/inquiry/stop/[token]` | Dead end or confirmation | **Go to the home page** |

### `/` Home

1. **Hero** (`<Liquid variant="hero">`, the definition split at ≥1024)
   - H1 (display): **Get found. Get chosen.**
   - Lead: "I build websites, set up Google listings, and run Sam, an AI receptionist, for local businesses in Keller and North Texas."
   - Actions: **Talk to Luke** (primary, lg) · "Call the demo line" (secondary, `tel:+18174820677`)
   - Footnote under the actions: "Demo line: (817) 482-0677. You'll talk to Sam, an AI receptionist, at a pretend heating and air company. Calls are recorded."
   - Right (≥1024) or below (mobile): `<Demonstration>` showing a **CallSummary**, the exact card Sam sends after a call. Example: "Maya R. · AC isn't cooling · Callback (817) •••-••42 · Today, 9:12 AM", captioned "Example".
2. **What I do** (`#services`, definition layout, three rows divided by hairlines, no cards)
   - H2: **Three ways to bring in more business**
   - **Websites.** "A fast, clear site written with you, built for phones first. Hours, services and how to reach you, where people look." → "See websites"
   - **Google listing.** "Your Business Profile set up and verified, with the right hours, photos, categories and services. I won't promise a ranking. I'll make sure everything is right." → "See websites" (same page, `#google`)
   - **Sam, AI receptionist** (plain text after the title: "Early access"). "When you can't get to the phone, Sam answers in your business's name, answers common questions, takes a message or transfers the call, and sends you what the caller needed." → "How Sam works"
3. **How we work together** (one row of three at ≥768, stacked below, plain ordinal text)
   - H2: **How it works**
   - "We talk. Tell me about your business and what isn't working. Email or a short call."
   - "I build it. You get a private preview as soon as there's something to see. Nothing goes live until you approve it."
   - "I stay on it. When your hours, menu or plans change, send me a message."
4. **About** (`#about`. Photo at 4 columns, text at 8.)
   - H2: **I'm Luke.**
   - "I'm 15 and I live in Keller. I started Mountline because a lot of great local businesses are hard to find online: wrong hours, slow sites, phones that ring out."
   - "I oversee every project myself. I use AI assistants for some behind-the-scenes work. If one ever writes to you, it says so, and I check everything before it goes out."
   - Footnote: "Based in Keller. Working with businesses in Southlake, Roanoke, Trophy Club, Colleyville and Grapevine."
5. **Closing band** (`<Liquid variant="band">`, the second and last gradient moment)
   - H2: **Tell me about your business.**
   - Action: **Talk to Luke**
   - Footnote: "Or email hello@mountline.dev."

**Deleted from home:** "You're great at what you do" and its fake business list, the Oak & Ember website and listing mockups (they move to `/websites` as real concept sites), the second example call, the Keller ZIP list and coordinates, the founder name block, and "A Keller business, easy to find."

### `/receptionist` Sam

1. **Hero** (Liquid)
   - Plain line above the H1: "Sam · Early access" (`t-label`, `--fg-2`, not a pill)
   - H1: **Sam answers when you can't.**
   - Lead: "Sam is an AI receptionist. It answers your calls in your business's name, answers common questions, takes messages and transfers calls when you want it to. Then it sends you what the caller needed."
   - Actions: **Request a trial** (primary) · "Call the demo line" (secondary)
   - Footnote: the standard demo disclosure (DESIGN §10).
   - Right: `<Demonstration label="Example call">`, a 3-line transcript plus the resulting CallSummary. **This is the only example call on the site.**
2. **What Sam does today** (definition layout, two columns: does / doesn't)
   - H2: **What Sam does today**
   - Does: "Answers in your business's name" · "Tells callers it's an AI and that the call is recorded" · "Answers questions you've saved, like hours and services" · "Takes a message with the caller's name, number and what they need" · "Transfers the call to you when you want it to"
   - Doesn't yet: "Book appointments" · "Quote prices" · "Take payments" · "Text callers"
3. **How a trial works** (an ordered list of four rows)
   - H2: **How a trial works**
   - "Tell me about your business. You'll get an email confirming I got it."
   - "A short walkthrough call. You hear Sam, I show you how it works, and we go over how your calls work today."
   - "Seven days with Sam, up to 60 minutes of calls. I'll walk you through turning on call forwarding on your phone. Your number stays the same."
   - "Switch back anytime. Turn call forwarding off and your phone rings like it always has."
   - Footnote: "After the trial we'll talk through options. Nothing is charged without your written OK."
4. **Trial form** (`#trial`)
   - H2: **Try Sam free during early access.**
   - Fields: Name, Business name, Type of business (select with Other → text), Email, Phone (optional), How did you hear about Mountline? (optional)
   - Button: **Request a trial**
   - Footnote: "I'll only use this to reply to you. Privacy" (link)
   - Success: "Thanks. Check your email for a confirmation. I'll reach out soon to set up a walkthrough."
   - Error: "Couldn't send that. Email hello@mountline.dev and I'll take it from there."
5. **Questions** (definition layout, 6 disclosure rows)
   - "Will callers know it's an AI?" / "Yes. Sam says so at the start of every call, and says the call is recorded."
   - "Why are calls recorded?" / "So I can check how Sam did and improve it. Call details go to you."
   - "Will it change my phone setup?" / "No. You keep your number and turn call forwarding on or off yourself."
   - "Does Sam book appointments?" / "Not yet. Sam takes down the request and you call back."
   - "What happens after the trial?" / "We talk through options. Nothing is charged without your written OK."
   - "What happens to my information?" / "It's used to follow up about Sam and nothing else. Privacy" (link)

### `/websites` Websites and Google listings

1. **Hero** (Liquid): H1 **Websites and Google listings, done right.** Lead: "I design and write websites with you, and set up your Google Business Profile so the right details show up when people search." Actions: **Talk to Luke about a website** · "See my work" (`#work`).
2. **Websites** (definition layout): H2 **Websites**. What you get: "Designed and written with you" · "Built for phones first, and fast" · "Hours, services and contact where people look" · "Your domain, in your name". Footnote: pricing **[Luke: keep "from $230" and "$25/month hosting and edits" or remove?]**
3. **Google listing** (`#google`): H2 **Google Business Profile**. "Setup and verification help" · "Accurate regular and holiday hours" · "Photos, categories and services" · "Linked to your website". Footnote: "I won't promise a ranking. I'll make sure everything is right." Pricing **[Luke]**
4. **Concept sites** (`#work`, a real list moved from `/luke`): H2 **Concept sites**. Lead: "Sites I've designed to show what's possible for local businesses. They're concepts, not official sites, unless the business approves them." Rows: preview thumbnail (real screenshot of each `*.mountline.dev` site) · type · Open ↗. Barber shop, Dog grooming, Restaurant, Auto detailing, Church, Commercial cleaning (HVAC hidden until published).
5. **How it works**: the same three steps as home (shared component).
6. **Questions** (5): cost, timeline, "Do I have to write it myself?", "Can you fix my current site?", "Do I own it?" (the existing answers, minus exclamation marks).
7. Closing line plus button (no gradient): **Ready when you are.** [Talk to Luke about a website]

**Removed:** the "Example projects" fake case studies (Dana and Oak & Ember), the AI receptionist and ads panes, the duplicate H1 at the bottom, and "What I do" as a parallel column. **[Luke: are Facebook and Instagram ads still offered?** If yes, add a third definition row "Local ads" and a contact option. If not, remove "ads" everywhere, including `/luke` and the pricing data.]

### `/contact` (all services)

- Hero (Liquid, short): H1 **Tell me about your business.** Lead: "Questions about Sam, a website or your Google listing all start here. I'll write back within a day or two." **[Luke: is a response-time promise OK? If not, drop the last sentence.]**
- Form (one column, `--container-text`):
  - **What can I help with?** `ChoiceList type="multi"`: Sam, AI receptionist · Website · Google listing · Something else. Pre-selected from `?interest=`.
  - Name · Business name · Email · Phone (optional)
  - Type of business (shown only when Sam is selected, the existing trade list)
  - Message (optional. Required when "Something else" is the only choice): "Anything I should know?"
  - How did you hear about Mountline? (optional)
  - Button: **Send**
  - Footnote: "I'll only use this to reply to you. Privacy"
  - Success (inline, replaces the form): "Thanks, {first name}. You'll get a confirmation email in a minute, and I'll reply soon." If Sam was selected, add: "Want to hear Sam now? Call (817) 482-0677." plus the disclosure.
- Under the form: "Prefer email? hello@mountline.dev". Nothing else on the page.
- **Backend:** reuse `submitSamRequest` / `handleSamRequest` with a new `interests` field (validated against an enum) and a service-aware acknowledgment email (the Sam copy when Sam is selected, a general copy otherwise). See BRIEF for the schema note.

### `/luke` Card

- Mobile-first card, and a real two-column layout at ≥1024 (photo and actions left, concept sites right) instead of a 390px strip.
- Order: photo · **Luke Nordin** · "Founder, Mountline · Keller, Texas" · **Save contact** (primary) · Email · Call the demo line (with the disclosure) · Visit mountline.dev.
- "What I do": three plain rows (Websites, Google listing, Sam · Early access). Concept sites: the same list component as `/websites`.
- **Removed:** "Scanned my card? Nice to meet you.", "I think I can help", "A good fit", and "Built by a local, for locals."

### `/privacy`, `/id`, 404, opt-out
- Privacy: H1 **Privacy**. Lead: "What I collect, why, and how to have it deleted." A DescriptionList of the existing seven items (keep the content, link the email address). "Last updated" footnote. No gradient.
- `/id`: token restyle only (Liquid full background, Clerk elements styled with tokens). Flow unchanged.
- 404: H1 **Page not found**. Body: "The link may be old or mistyped." [Go to the home page]. No gradient.
- Opt-out: H1 **You're unsubscribed** (or the existing states). Same shell.

---

## B. Client app (`/o/[slug]`)

**Audience:** a busy owner on a phone, between jobs. Answers in this order: is Sam on, who called, who do I need to call back, how do I change what Sam says.

**Keep unchanged:** the passcode screen, invite landing and first-run onboarding (the gradient welcome), owner auth, cookies, PWA and tenant checks.

### Navigation
- **<1024:** an iOS bottom tab bar with 4 items: **Overview** (house), **Calls** (phone, with a badge for the open call-back count), **Receptionist** (person/voice icon), **Settings** (gear). Each screen has a large title that collapses into a 44px nav bar on scroll. Detail views push, with a back button labeled with the parent ("Calls").
- **≥1024:** a 240px sidebar (shop name plus "Demo · 6 days left" in the header), the same four items, and a 720px content column. Calls becomes a split view at ≥1280 (list 380px plus detail).
- URLs: `/o/[slug]` (Overview), `/o/[slug]/calls`, `/o/[slug]/calls/[id]`, `/o/[slug]/receptionist`, `/o/[slug]/receptionist/[section]`, `/o/[slug]/settings`, `/o/[slug]/settings/help`. These are real routes, so back, refresh and share work. Today state lives in `?tab=` and the settings sections aren't addressable. Keep `?tab=` redirects for old links.

### Old to new mapping

| Old tab | New home | Why |
|---|---|---|
| Home | **Overview** | Rebuilt around status and attention. The stat grid and 7-day chart are removed |
| Calls | **Calls** (All) | Retitled from "This line". Sample calls separated |
| Leads | **Calls → "Call back" segment**, plus the top of **Overview** | A lead is a call that needs a call back. Same object, so it lives in the same place. One name: "Call back" |
| Sam | **Receptionist** | Named for what it is. The "Sam" name stays in the content ("Sam is answering") |
| Sam → Notifications | Split: the transfer number goes to **Receptionist → Call handling**. Email summaries go to **Settings → Notifications** | Call routing is receptionist behavior. Email is the owner's preference |
| Help | **Settings → Help and support** | Used rarely, so it doesn't deserve a tab |
| You | **Settings** | Account, demo period, add to home screen and sign out. Hours moved out (they were duplicated) |

### Overview
1. Large title: **{Business name}**. Subtitle: "Good morning, Jordan" (`--fg-2`). The "Demo" eyebrow is removed. Demo status lives in Settings and the sidebar.
2. **Status row** (a single inset group, the most important element):
   - Live: `StatusDot live` "**Sam is answering**". Meta: "Your hours: open until 5 PM", or "After hours: taking messages".
   - On a call: `StatusDot live` "**On a call now**", plus an elapsed time (tabular sans) and "Caller ••0142". It updates politely.
   - Paused: hollow dot "**Sam is paused**", with a secondary button "Turn Sam on".
   - Tap → Receptionist.
3. **Call back** (group header "Call back · 3"): up to 3 rows (name or "Caller ••0142", reason, time), with the trailing actions "Call" (tel icon button) and "Done". "See all" → Calls (Call back segment). Empty: "You're all caught up."
4. **Recent calls** (group header): the latest 5 real calls (name, outcome, time) → call detail. "See all calls" row.
5. If there are only sample calls: an `EmptyState`: "**No calls yet.** Call your demo number to hear Sam answer as {Business}. Your calls will show up here." The sample calls appear below under the group header "Examples", with the footer "These show how calls will look. They aren't real callers."

**Removed:** Calls answered, Missed calls saved, After hours, Average length, Last 7 days chart, the tinted card and the header wash.

### Calls
- Large title **Calls**. A `SegmentedControl`: **Call back** (default when the count > 0) / **All**.
- Row: leading status (a live dot only for the in-progress call), title = caller name or "Caller ••0142", subtitle = the reason in one line, meta = time. Two-line rows, 72px.
- Groups by day ("Today", "Yesterday", "Dec 13"). Samples always last, under "Examples" with the footer above.
- **Call detail** (push): title = caller. A CallSummary group (Reason, Name, Callback number masked except the last 4 **[Luke: show the full callback number to the owner?]**, Best time, Outcome: "Took a message" / "Transferred" / "Answered a question"). Then Time and duration. Actions: **Call back** (primary, tel) · "Mark done" / "Mark not done" (secondary). "Transcript" disclosure (collapsed, chat-style lines in `t-callout`). Recording: "No recording in this demo" (footnote) instead of a player.
- States: skeleton rows; empty Call back ("You're all caught up."); empty All ("No calls yet." plus how); error ("Couldn't load calls." Try again).

### Receptionist
- Large title **Receptionist**. Subtitle: "Changes apply to the next call."
- **Status group:** `Switch` "Sam is answering" (on/off). Turning it off opens a Sheet: "**Pause Sam?** While Sam is paused, Sam won't answer calls for {Business}. You can turn it back on anytime." [Pause Sam] (primary) [Cancel]. No routing internals.
- **"What callers hear"** group: Greeting ("Thanks for calling Keller Family Dental…") · Hours ("Mon–Fri 8 AM–5 PM") · Answers ("3 questions") · Services ("Cleaning and exam, +2").
- **"How Sam handles calls"** group: After hours ("Take a message" / "Say you're closed, then take a message") · Transfers ("To (817) •••-••90" or "Off") · Voice ("Grace, polished").
- Footer of the last group: "Sam always says it's an AI and that calls are recorded. Sam doesn't book appointments, quote prices or text."
- **Section detail** (push): the title is the section name. The nav bar trailing button is **Save** (disabled until there's a change, with the footnote "Make a change to save"). Content uses Fields, plus a read-only preview line where useful: Greeting shows the fixed disclosure sentence as non-editable text above the editable tail ("Sam always starts with: 'Hi, this is Sam, an AI receptionist for Keller Family Dental. This call is recorded.'"). Answers and Services are editable lists with "Add a question" and swipe or "Delete" per row (with Undo toast). Leaving a dirty form asks "Discard changes?".
- After saving: a "Saved. Call your demo number to hear it." toast.

### Settings
- Large title **Settings**.
- **Business:** Business name, City, Your name (read-only rows with the footer "To change these, message us.") **[Luke: should owners edit these?]**
- **Notifications:** "Email call summaries" switch, Email address.
- **Demo:** "6 days left · 12 of 60 minutes used", with the footer "Your demo ends Dec 22 or after 60 minutes of calls, whichever comes first. We'll reach out before then."
- **Help and support** (push): "Message Mountline" (thread plus composer, the existing notes; "A person reads every message."), "What Sam can do" (the honest capability list), "Email hello@mountline.dev".
- **App:** "Add to Home Screen" (push: 3-step instructions), "Privacy" (link).
- **Sign out** (its own group, `--danger` text, ConfirmDialog "Sign out of {Business}?").

### Removed from the client view (complete list)
- Any mention of the "demo line" as routing, "this line", "put on the line", "take off the line", or "dial-in".
- Demo-line switching and on/off-the-line state.
- The brief or prompt ("Show full brief"), and any prompt or system configuration.
- Owner link rotation, revocation, invite creation and codes.
- Reset, duplicate, archive and delete.
- "Sample" tags inside the real feed (moved to the labeled Examples group).
- Internal copy: "On a real trial, you just turn off call forwarding.", "Callers will hear the Mountline demo line.", "Saved for this demo. Summaries stay in the app.", "On this demo line Sam takes a message instead of placing the transfer.", "Texting waits on carrier registration.", "He answers this demo line."
- Decorative analytics: the stat grid, the 7-day bar chart, "Missed calls saved".
- Mono timers and durations (now sans with tabular numerals).

---

## C. Admin console (`/demo`, desktop-first)

**Shell:** `data-density="compact"`, dark and light both supported (it follows the device like everything else; today it's dark-only). A 240px sidebar plus main. Usable at 768 (the sidebar collapses to icons), with no horizontal overflow at 390 (read-only lists).

**Sidebar**
- **Businesses** (the default): every demo and, later, client profile.
- **Calls**: all calls across businesses.
- **Demo line**: the shared demo number and its state.
- **Access**: owner links, codes and sessions.
- (bottom) **System**: environment health (today's `/demo/settings`). Account menu (Clerk user, Sign out).

**Businesses** `/demo`
- A Table: Name · Type · City · Status (StatusDot plus label: "On demo line", "Ready", "Paused", "Archived") · Owner last opened · Updated (mono-sm). Search (`/`), a status filter, and a primary **New business** button.
- **Business detail** `/demo/[id]`. Header: name, StatusDot, city. Actions: **Open owner view** (secondary), plus a `Menu` (···) with Duplicate · Reset demo data… · Archive · separator · Delete… (destructive). In-page Tabs:
  - **Profile**: business name, spoken name, type, city, service area, owner first name, hours (a 7-row editor). Save bar at the bottom when dirty.
  - **Receptionist**: greeting tail (with the fixed disclosure shown read-only), answers, services, what Sam collects, tone and voice, sample callers. Read-only "Generated brief" in a mono code block behind a "View generated brief" disclosure. **Admin-only.**
  - **Calls**: a table of this business's calls (Caller · Reason · Outcome · Duration · Time). A filter for Live only / Sample + live. Row → a side panel with the transcript.
  - **Access**: owner link status ("Active · expires Dec 22 · last used Dec 16"), **Create link** (shows the link and code once, in a Sheet, with Copy), and Rotate link… and Revoke… as danger-secondary buttons in a separate "Danger zone" group, each with a ConfirmDialog that says what happens ("The current link and code stop working immediately. Jordan will need the new link.").
  - **Demo**: is this business on the demo line, with **Put on demo line** / **Take off demo line** (ConfirmDialog: "Only one business can be on the demo line. Ridge Line Auto will be taken off."). A web call tester ("Start test call") and the QR code for calling from a phone.
- **Inspector column** (≥1280): owner notes (the support thread, with reply by email), the demo period, and recent activity.

**Calls** `/demo/calls`: a cross-business table (Business · Caller · Reason · Outcome · Duration · Time), filters by business and outcome, row → the transcript panel.

**Demo line** `/demo/line`: the demo number (mono), which business is on it and since when, the 7-day window remaining, dial-in routing state with an on/off switch (ConfirmDialog), and the line history.

**Access** `/demo/access`: all owner links (Business · Status · Created · Expires · Last used), with per-row Menu actions (Copy link, Rotate…, Revoke…). The admin allowlist status is shown read-only.

**System** `/demo/system`: the current env diagnostics as a DescriptionList with ok/missing states (StatusDot "error" for missing), and "The demo portal never uses the public Sam agent."

**Destructive actions:** they live only in the Menu (Reset, Archive, Delete) or a Danger zone group (Rotate, Revoke, Take off line, routing off). All use ConfirmDialog. Delete requires typing the business name. None sit next to Copy or Save.
