# Implementation brief: Mountline design system and redesign

For a coding agent (Cursor cloud agent or Codex) working in `MrWxlfz/mountline`. Read `DESIGN.md`, `IA.md` and `AUDIT.md` (they ship in the Phase 1 PR under `docs/design-system/`, with DESIGN.md at the repo root) before writing code.

**Ground rules for every phase**
- Work on a branch, open a PR, and let Vercel build a preview. **Do not merge.** Luke reviews the preview and gives the OK. Atlas merges.
- **Do not touch:** owner auth (`lib/demo/owner-access.ts`, `owner-session.ts`, `owner-gate.ts`, `invite-*.ts`, `app/o/actions.ts` signatures and checks), Clerk and the admin gate (`proxy.ts`, `lib/demo/admin-gate.ts`), Retell (`app/api/retell/*`, `app/api/receptionist/*`, `lib/demo/retell.ts`, `prompt.ts`, `disclosure.ts`), inquiry plumbing (`lib/leads/*` logic, `app/api/cron/*`, `app/api/inquiries/*`, `app/api/webhooks/*`), and the Supabase schema and migrations (except the one optional migration in Phase 2, which needs Luke's OK), `lib/demo/store.ts` queries, tenant checks, and the public Sam agent.
- Server actions keep their names and inputs. UI changes call the same actions.
- No new dependencies, except possibly `postcss-custom-media` (dev). No new paid services.
- All copy goes in `content/site.ts` (public) or a new `content/app.ts` (client app and admin strings). No hard-coded strings in components.
- Keep `npm run typecheck`, `lint`, `test:receptionist`, `test:demo` and `test:inquiries` green.

**Local setup (for screenshots)**
`npm install` (`npm ci` fails today because the lockfile is out of sync; fix it in Phase 1, see below). Then `DEMO_PORTAL_FIXTURE=1 npx next dev`. Owner app: `/o/keller-family-dental`, code `142857`. Admin: `/demo` (fixture mode bypasses Clerk locally only). Fixture data lives in `lib/demo/fixture*.ts`. Add fixture variants for **empty** (a profile with zero real calls and no samples), **paused** and **error** (env flag `DEMO_FIXTURE_FAIL=calls` makes `listProfileCalls` return `{ ok: false }` in fixture mode only) so the states can be screenshotted.

---

## Phase 1: foundation plus two reference implementations (STOP for review)

**Goal:** the system exists in code, and two surfaces prove it: the **home page** and the **client app**, end to end. Luke reviews them on a Vercel preview before anything else changes.

**Recommended agent:** one Grok 4.7 round at **high** effort (a large, multi-file but non-auth change), then at most one **medium** round for review fixes.

### 1a. System
- Add `DESIGN.md` (repo root, from `/workspace/design-system/DESIGN.md`). Add `docs/design-system/{AUDIT,IA,BRIEF}.md`.
- Rewrite `AGENTS.md`: replace "Brand and copy" and "Current priorities" with the DESIGN.md §12 snippet. Delete the stale lines ("Do not redesign the whole site", "Public pages follow docs/design/ (light only…)", "Remove unclear stats…"). Keep the architecture, auth and review sections.
- `styles/tokens.css`: every token in DESIGN.md §2–7, light and dark, `@custom-media` breakpoints. `styles/base.css`: reset, the `.t-*` type classes, the focus ring, `::selection`, reduced motion. Import both once from `app/layout.tsx`.
- `components/system/`: Page, Container, Section, PageHeader, Stack, Text, Button, IconButton, TextLink, Field, Input, Textarea, Select, Checkbox, Switch, SegmentedControl, ChoiceList, List, ListRow, DescriptionList, Table, StatusDot, SiteNav, SiteFooter, TabBar, Sidebar, Tabs, Sheet, ConfirmDialog, Menu, Toast, EmptyState, ErrorState, Skeleton, Spinner, Banner, Liquid, Demonstration, CallSummary. Use Radix (installed) for Dialog, DropdownMenu, Switch and Tabs behavior.
- `components/system/liquid.tsx`: port the aurora from `components/surface/surface.css` unchanged in look. Add pause-when-offscreen and the variants hero, band and full.
- `components/brand/wordmark.tsx`: the wordmark as inline SVG paths (convert from Figtree 600). Stop loading Figtree and Fraunces fonts anywhere except the OG image route, which may keep Figtree for its text.
- `scripts/check-design-tokens.mjs` plus `"check:design"` in package.json, run inside `build`. Scope it to `app/(marketing)/page.tsx`, `app/o/**`, `components/owner/**`, `components/site/**` and `components/system/**` for now, and widen it each phase.
- A **/system** dev-only route (`app/(dev)/system/page.tsx`, a 404 when `NODE_ENV==="production"`) that renders every primitive in every state, light and dark. It's the reviewer's checklist and the screenshot source for components.
- Repo hygiene: regenerate `package-lock.json` so `npm ci` works, and pick one package manager. Vercel's current install command decides which; check the Vercel project settings (read-only) and delete the other lockfile. Pin `@emotion/is-prop-valid`. Align `framer-motion` and `motion` to the same 12.x so `/work` compiles.

### 1b. Home page (`app/(marketing)/page.tsx`)
- Build exactly the IA.md §A Home outline with the IA copy: hero, What I do, How it works, About, closing band. New nav and footer (SiteNav and SiteFooter) for **all** marketing pages, since the shell is shared. The other pages keep their bodies until Phase 2.
- Move the copy into `content/site.ts` under a new `home` key. Delete the dead keys: `announce`, `rebrand`, `REBRAND_NOTICE_UNTIL`, `story.problem*`, `kellerCoord`, `towns.items[].zip`, `what.panes` and the "Oak & Ember" mockup keys once nothing references them.
- Delete: `components/site/home/{problem,keller,offers,announce,what-i-do,pricing}.tsx` (if unreferenced after the change), `components/site/reveal-observer.tsx`, `components/site/first-touch.tsx` (if it only animates), and the rebrand notice.
- Keep: the `businessJsonLd` script and metadata (update the title to "Mountline · Get found. Get chosen.", and update the description to match the new lead).

### 1c. Client app (`app/o/[slug]/**`, `components/owner/**`)
- Implement IA.md §B: routes `/o/[slug]`, `/calls`, `/calls/[id]`, `/receptionist`, `/receptionist/[section]`, `/settings`, `/settings/help`, and redirects from `?tab=home|calls|messages|receptionist|support|account` to the new routes. The owner cookie's path (`/o/[slug]`) already covers the sub-routes. **Every new page must call `openOwner(slug)` exactly like the current `page.tsx`** and render the passcode screen when it returns null.
- Share data loading through one server helper (`lib/demo/owner-view.ts`) that wraps the existing calls: `getProfileBySlug`, `listProfileCalls`, `listSupportMessages`, `sampleCalls`, `leadsFromCalls`, `activeCall`, `daysRemaining`, `minutesUsed`. No new queries.
- Separate samples from real calls in the view model (`source === "sample"` → the "Examples" group).
- TabBar below 1024, Sidebar at 1024 and up. Large titles. Push detail views. Sheets for the pause confirmation and sign-out.
- Settings sections save through the existing `saveOwnerReceptionist` with the same patch shape. Split Notifications across Receptionist (transfer number, after hours) and Settings (email and summaries) **in the UI only**.
- Live call: keep the existing `/o/[slug]/live` polling. Render it with StatusDot live, tabular sans digits.
- Restyle the passcode, invite landing and onboarding with tokens and `<Liquid variant="full">`, keeping the look Luke approved. Change only type and spacing to match the scale, and the copy where IA says so.
- Delete `app/o/owner.css` rules that the primitives replace. The target is under 200 lines of app-specific layout CSS, with no colors or sizes.
- Remove every string listed in IA.md "Removed from the client view". `grep -ri "demo line\|this line\|dial-in\|brief\|prompt" components/owner app/o` must return nothing user-visible.

### Phase 1 acceptance criteria
- [ ] DESIGN.md is at the root, AGENTS.md references it, and `npm run check:design` passes and is part of `build`.
- [ ] The home page matches IA §A Home section for section, has one primary action ("Talk to Luke"), shows the demo disclosure once, uses the gradient in exactly two places, and has no italic accent words, eyebrows, pills, fake businesses, ZIPs or coordinates.
- [ ] The client app has exactly 4 top-level areas. Overview answers "Is Sam on?" within the first viewport at 390×844 without scrolling, followed by the call-back list. There's no stat grid or chart.
- [ ] Old `?tab=` links redirect correctly (including `messages` → `/calls?filter=callback`).
- [ ] Owner flows work in fixture mode: passcode in, invite link in, pause and unpause, edit and save each receptionist section, mark a call done and not done, send a support message, add-to-home instructions, sign out.
- [ ] Sample calls never appear mixed with real calls, and are always under "Examples" with the footer.
- [ ] Mono doesn't appear anywhere in the client app or on the home page.

**STOP.** Post the preview URL and the screenshot set, then wait for Luke's OK before Phase 2.

---

## Phase 2: the rest of the public site

**Recommended agent:** Grok 4.7 **high** for one round (the contact form touches the inquiry handler), plus **medium** for fixes.

- `/receptionist`, `/websites`, `/contact`, `/luke`, `/privacy`, 404, `/inquiry/stop/[token]` and `/id` (token restyle only, Clerk components themed through their `appearance` prop, with no flow change): IA.md §A outlines and copy.
- **Contact for all services:** extend `components/site/sam-form.tsx` into `components/site/contact-form.tsx` (ChoiceList of interests, the conditional trade field, a message field). Extend `handleSamRequest`'s parsing to accept `interests: ("sam"|"website"|"google"|"other")[]` and `message` with strict validation and length limits. Keep its rate limiting, opt-out token and hashing untouched. Add a general acknowledgment email next to `samAcknowledgment`, and pick the template by interest. Add unit tests in `lib/leads/__tests__` for each interest combination.
  - Storage: if the inquiry record has no place for interests and message, **first** put them in the existing free-text or notes field, if there is one. Propose a migration (`interests text[]`, `message text`) only if there isn't, as a separate SQL file for Luke to run. **Don't apply it.**
  - The `/receptionist` form posts the same action with `interests=["sam"]`.
- `/websites`: the concept-site list with real screenshots of the `*.mountline.dev` sites. Capture them with Playwright into `public/work-previews/` (that folder already exists; reuse any current images). Pricing and ads follow Luke's answers to the open questions.
- Delete: the Oak & Ember mockups, `components/site/home/{faq,how-it-works}.tsx` if they were replaced by shared sections, the `what`, `how.steps[].n`, `pricing` (if removed) and `card.why/fit` content keys, Fraunces font files, `components/surface/site.css` and `app/(marketing)/marketing.css` rules that are no longer used (the `.mk-portal`, `.pt-*` and `.ip-*` team-portal rules stay until Phase 3), and `/work/*` **only if Luke confirms** it's unused.
- Widen `check:design` to all of `app/(marketing)/**` except the team portal.

**Acceptance:** every page has one primary action. "Early access" appears at most once per page. The disclosure sits next to every demo number. A website-only inquiry and a Google-only inquiry can be sent from `/contact` and produce the right acknowledgment email (verified with the test transport, not a real send). `/luke` has a real desktop layout. No page uses the gradient outside §4.3.

---

## Phase 3: admin console (and team portal tokens)

**Recommended agent:** Grok 4.7 **high** (it touches gated admin pages and many actions, but no auth logic), plus **medium** for fixes. This could run on Codex instead if Luke prefers. The work is UI-heavy and well specified.

- Implement IA.md §C: the `app/demo/(console)/layout.tsx` sidebar shell, `/demo` (Businesses), `/demo/[id]/{profile,receptionist,calls,access,demo}` (keep `/demo/[id]` redirecting to `profile`), `/demo/calls`, `/demo/line`, `/demo/access` and `/demo/system` (move `/demo/settings` there, with a redirect).
- Every page keeps the existing admin gate call (`adminPageGate(decideDemoAdmin(...))`) **as its first line**. Add a test asserting each new route file calls it. (A grep-based test is fine.)
- Actions keep their names: `createDemo`, `saveDemo`, `duplicateDemo`, `archiveDemo`, `resetDemo`, `deleteDemo`, `putOnDemoLine`, `shareOwnerLink`, `revokeOwnerLink`, `activateDialIn`, `startDemoCall` and `finishDemoCall`. Every destructive one runs through ConfirmDialog. Delete requires the typed name.
- Cross-business Calls and Access need list queries. Compose them from the existing store functions (`listProfiles` plus per-profile calls). If that's too slow at current volume (it shouldn't be, with under 20 profiles), stop and ask before adding a query.
- Light and dark both supported. The compact density. No horizontal overflow at 390.
- The team portal (`/team/receptionist/**`, `components/receptionist-portal/**`): swap its colors and type for tokens and primitives. **No IA change.** Remove `.mk-portal`, `.pt-*` and `.ip-*` from `marketing.css` when it's done.
- Delete `components/ui/*` files with no imports (verify with `tsc` and a build). Widen `check:design` to the whole repo except `components/event/**` and OG image routes.

**Acceptance:** each of the five concerns (businesses, receptionist config, calls, demo line, access) has its own place. No destructive action sits beside Copy or Save. Every destructive action has a confirmation that explains its effect. The keyboard shortcuts work. System shows env health without exposing values.

---

## Quality gates (every phase, attach to the PR)

1. **Screenshots:** every changed route at **390, 768, 1280 and 1440**, in **light and dark**, full page, with `reducedMotion: "reduce"`. Put the Playwright script in `scripts/screens.mjs` (reuse `/workspace/design-system/tools/shoot.js` as a starting point) and upload the outputs as PR artifacts or to the PR description. Include the client app's **empty, loading (skeleton forced by a 3s fixture delay), error, paused and on-a-call** states, plus long content: a 40-character business name, a 300-character call reason, 12 FAQs and 10 services.
2. **Keyboard:** tab through every page. The focus ring is visible on every stop, the order is logical, sheets trap and restore focus, and `Esc` closes. Record the stops for Overview, Receptionist → Greeting, the contact form and the admin business detail.
3. **Accessibility:** axe-core (`@axe-core/playwright` as a dev dependency is acceptable) shows zero serious or critical violations on every changed route in both themes. Tap targets are ≥44px (scripted check: interactive elements under 44px at 390 must be zero, except inline text links inside paragraphs).
4. **Function:** every button and link on changed pages does something real. No dead `#` links. Fixture flows from Phase 1's acceptance list pass. `npm run build` passes with `check:design`.
5. **Truth check:** every capability claim on changed pages appears in the honesty list (DESIGN §10). Grep shows no "24/7", "never miss", testimonial, stat or price outside the approved spots.
6. **Real-time review:** Atlas watches the preview on a phone-size and a desktop viewport before passing it to Luke. "Compiles and looks like Vercel" isn't the bar. "A dentist can use it without explanation" is.

---

## CTO assessment

**Recommended implementation:** the three phases above: a token-and-primitive foundation, proven on the two highest-traffic surfaces before it spreads. That forces the system to be real (it has to survive both a marketing page and a mobile app) and gives Luke a review gate before most of the work.

**Required integrations:** none new. It uses the existing Next.js, Supabase (read-only, apart from one optional migration Luke would run), Clerk (unchanged), Retell (unchanged), Purelymail SMTP (unchanged; there's a new acknowledgment template but the same transport) and Vercel previews.

**Estimated cost:** about **6 cloud-agent rounds total**: 3 at high effort (one per phase) plus up to 3 at medium for review fixes. Plus Atlas review time. No new paid services and no spend. A rough share of weekly usage: Phase 1 is the biggest (~40% of the build work), and Phases 2 and 3 are ~30% each. If usage runs hot, Phase 3 can wait. The admin is internal, and only Luke sees it.

**Operational risks**
- *Owner auth regressions from the new routes.* Mitigation: each route calls `openOwner`, and there are fixture tests for a missing cookie, the wrong slug and an expired session.
- *The inquiry form change breaks lead capture.* Mitigation: Phase 2 is high effort with unit tests, the test transport only, and Luke sends one real test inquiry after deploy.
- *Lockfile and package-manager change breaks the Vercel build.* Mitigation: done in Phase 1 and verified on the preview build before merge.
- *Big-bang CSS deletion removes something still used by `/team` or `/event`.* Mitigation: scoped deletion per phase, and team and event CSS stay until Phase 3.
- *Scope creep into features* (booking, texting, analytics). These are explicitly out.
- *Design drift after this redesign.* Mitigation: `check:design` in the build, plus the AGENTS.md rule.

**Simpler alternative:** keep the current CSS and do a copy-and-IA pass only: rewrite strings, cut sections, rename and merge the owner tabs, and fix contrast and tap targets. About 2 medium rounds. It would fix maybe 60% of what Luke is reacting to (copy, redundancy, the tab structure), but not the 53 font sizes, 38 radii and three token sets, so the next change would drift again. **I recommend the full plan,** but the copy pass is a reasonable fallback if usage is tight this week.

---

## Open questions for Luke (answer before Phase 2, ideally before Phase 1)

1. **Home primary action:** "Talk to Luke" (founder-led, goes to the all-services contact form), or keep Sam-first ("Request a trial")?
2. **Facebook and Instagram ads:** still a service? If not, they get removed everywhere.
3. **Prices on the public site** ("from $230", "$100", "$25/month"): keep, or "Pricing on request"?
4. **Footer sign-in link:** today "Client login" goes to `/id`, which owners don't use. Options: remove it, or point it to a page that explains "Use the link we sent you".
5. **Owners seeing the full callback number** in call details (today it's masked to the last 4 everywhere)?
6. **Contact response time:** OK to promise "within a day or two"?
7. **`/work/*` concept pages:** still used anywhere? If not, delete them.
8. **Buttons:** the system retires pill-shaped buttons for 10px rounded rectangles. Pills plus a gradient hero is the most template-looking pattern on the site. This changes the sign-in button shape slightly. OK?
