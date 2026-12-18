# Mountline implementation audit and migration matrix

Baseline `83f9bc7` with approved design reference `dbc8b7c`. This inventory covers 53 existing page and HTTP route entries, including development screens, plus metadata, redirects, server actions and integrations. It is a source audit of the checked-in application and migrations. It does not certify the contents of a deployed database, credentials, vendor accounts or delivery of a specific call or email.

**Release decision.** Ship the presentation changes for review first. The existing owner app is backed by personalized demonstration records. A real phone event in `demo_calls` still belongs to that demonstration. An expiring owner invitation is an access grant. It does not establish a trial, payment state or dedicated phone line.

## Four distinct contexts

| Context | Authority and storage | Allowed behavior | Boundary |
| --- | --- | --- | --- |
| Public example | Public marketing and sample screens, bundled fictional records, page memory | Step through a call, search, mark done and undo, simulate a pause | No workspace writes, owner cookies, portal IDs, dialable sample numbers, Retell setup or customer events. The marketing demo line is an explicit separate action with recording disclosure. |
| Personalized sales demo | Clerk admin manages `demo_profiles`. An owner can access a specific profile via a current `demo_owner_access` grant. Sessions and calls belong to the demo system. | Personalization, limited shared-line window, browser/phone tests, simulated examples, real demo-call records, callbacks and support | Keep the source label on every real test. Keep sample lists out of callback counts and customer reporting. Do not move a profile to production by renaming its status. |
| Trial | Proposed customer workspace, explicit membership and verified number/agent assignment | Limited live operation only after consent, setup and end-to-end validation | Separate from sales examples and temporary demo-line assignment. Enforce start, stop, minute limit and agreed fallback server-side. Never infer these from invite expiry. |
| Production | Same proposed customer boundary with approved activation | Dedicated routing, scoped history, settings, real callbacks and audited changes | No demo profile, synthetic records or shared agent as a fallback. Activation and migration require operator approval. |

## Route inventory and destination

Paths below retain existing URLs unless a new destination is called out. Brackets denote dynamic route segments.

| Existing route or entry | Capability to preserve | Destination and phase |
| --- | --- | --- |
| `/` | First-touch attribution, website and Google services, Sam demonstration and trial, FAQ, founder, contact, metadata | 1 · Unified homepage, real photography, service and conversion links |
| `/receptionist`, permanent redirect from `/receptionist/early-access` | Phone demo, disclosure, example, how forwarding works, trial terms, request form, questions | 1 · Sam with a procedural waveform, labeled examples and an in-page trial inquiry |
| `/websites` including `#google` | Website, business listing, bakery demonstration, process, ownership, pricing and questions | 1 · Services with linked Google details and portfolio |
| `/work/auto-detailing`, `/work/barber-shop`, `/work/beauty-studio`, `/work/contractor`, `/work/local-gym`, `/work/pet-grooming`, `/work/restaurant`, `/work/startup` | Eight standalone concept sites with their own visual identities and example interactions | 1 · Portfolio index, shared concept identification and navigation. Label fictional businesses and simulated inquiries. |
| `/luke` | Founder contact card, vCard, email, current demos, phone demo, source tracking | 1 · Founder and work page. External demo sites remain examples. |
| `/contact` | Multiple interests, conditional fields, tracking, bot protection, pending/success/failure, email fallback | 1 · Branded inquiry form with the same server action |
| `/privacy`, `/inquiry/stop/[token]` | Information handling, opt-out confirmation, validated POST on explicit request, outcome and retry | 1 · Readable privacy and follow-up controls. Never consume on GET. |
| `/id/[[...mountline-id]]`, `/client-login`, `/auth/redirect` | Clerk identifier, password, code, identity provider, additional factor, fallback, legacy redirect, safe return path | 1 · Gradient ID around the existing Clerk state machine. No public signup. |
| `/no-account`, `/access-restricted` | No membership, switch account or return home | 1 · Shared account presentation with the same access outcomes |
| `/demo/sign-in`, `/dashboard/receptionist` | Clerk admin sign-in and legacy redirect | 1 · Preserve safe demo return. 3 · Console entry |
| `/o/[slug]/i/[token]` | Invite lookup, constrained social preview, explicit token exchange | 1 · Align entry appearance. 2 · Preserve invitation and passcode behavior |
| `/o/[slug]` | Slug and session guard, passcode, intro, install, status, live call, recent activity, pending callbacks and query redirects | 2 · Owner overview using the server view. Preserve legacy tab and call links. |
| `/o/[slug]/calls`, `/o/[slug]/calls/[id]` | Authorized call history, examples, filters, summary, transcript, callback link if available, done/reopen | 2 · Searchable split inbox and mobile sheet with routable details |
| `/o/[slug]/receptionist`, `/o/[slug]/receptionist/[section]` | Pause, greeting, hours, answers, services, handling, after-hours, transfer and notification preferences | 2 · Keep allowlisted patches. Distinguish stored preferences from applied routing. |
| `/o/[slug]/settings`, `/o/[slug]/settings/help` | Account, install, access information, sign-out, support history and message delivery | 2 · Owner settings, appearance and support |
| `/o/[slug]/live`, `/o/[slug]/icon`, `/o/[slug]/splash`, `/o/[slug]/manifest.webmanifest` | Authenticated presence polling, PWA metadata and per-shop assets | 2 · Preserve private cache policy, iPhone safe areas, home-screen icon and launch behavior |
| `/demo`, `/demo/new`, `/demo/settings` | Admin-only profile list, search, line state, new profile, portal and integration setup | 3 · Console businesses, demonstrations and health |
| `/demo/[id]`, `/demo/[id]/owner` | Profile editor, opens a demo session, calls, preview, invite state, support and line controls | 3 · Demo detail and owner preview. Opening a session can write data. Do not probe live records for visual QA. |
| `/team/receptionist`, `?view=studio` | Team-only line controls, test calls, agents, voice, prompts, numbers, published settings and histories | 3 · Console receptionist tools with separate team authorization |
| `/team/receptionist/owner`, `/team/receptionist/staff` | Legacy owner redirect carrying agent/call, team call reader | 3 · Console operations. This surface remains internal. |
| `/api/receptionist/demo-call`, `/api/receptionist/demo-call/[callId]`, `/api/receptionist/demo-call/[callId]/end` | Start, view and finish browser demos with existing limits, session ID and token validation | Keep current contract. Regression gates in 3 and 4 |
| `/api/retell/inbound`, `/api/retell/events` | Retell webhook authorization, current demo assignment, dynamic brief, event parsing, persisted demo calls | Preserve demo handling in 3. Add separately approved customer dispatch in 4. |
| `/api/cron/inquiry-email`, `/api/inquiries/opt-out`, `/api/webhooks/resend` | Scheduled email worker, unsubscribe and provider event processing | Preserve in 1. Exercise with controlled providers in 4. |
| `/event` including `?operator=1` | Standalone event experience, audio, operator controls, shortcuts, reduced motion | Retain separate presentation. Operator mode is a presentation switch, not an authorization role. |
| `/system`, `/directions/[direction]/[[...view]]` | Development component catalog and approved comparisons | Keep development-only. Public samples must not expose the simulated ID flow. |
| Root error and not-found boundaries, demo not-found, owner loading, robots, sitemap, favicon, Apple touch icon, OG and invite social images | Recovery, indexing, preview safety, metadata and shared identity | 1 · Public shell and metadata. 2–3 · Keep app-specific route boundaries. |

## Server actions and integration ownership

| Existing source | Actions and contracts | Migration |
| --- | --- | --- |
| `app/actions/submit-sam-request.ts` | `submitSamRequest` → validation and honeypot, per-request rate reservation via Supabase, Purelymail SMTP notifications and receipt. Used by both public forms. | 1 · Retain field names, source fields, conditional validation and errors. Verify delivery separately. |
| `app/actions/submit-inquiry.ts`, `submit-lead.ts` | `submitInquiry` uses `submit_mountline_inquiry` and the email worker. `submitLead` inserts into leads. Separate from the currently mounted form path. | Preserve both. Do not double-submit or assert that SMTP requests automatically populate the legacy CRM. |
| `app/o/actions.ts` | `submitOwnerPasscode`, `exchangeOwnerInvite`, `completeOwnerIntro`, `signOutOwner` | 2 · Validate current grant, profile and path-scoped signed HttpOnly session, hashed credentials, attempt window, expiry and revocation. Keep Clerk independent. |
| Same owner actions | `setOwnerPause`, `saveOwnerReceptionist`, `setOwnerLead`, `sendOwnerSupport` | 2 · Reauthorize each action. Keep profile-scoped calls, configuration validation, support throttling and mail fallback. |
| `app/demo/actions.ts` | `createDemo`, `saveDemo`, `duplicateDemo`, `archiveDemo`, `resetDemo`, `deleteDemo` | 3 · Profile lifecycle with separate destructive confirmations, session history and audit. Never target customer storage. |
| Same admin actions | `shareOwnerLink`, `revokeOwnerLink`, `putOnDemoLine`, `activateDialIn`, `startDemoCall`, `finishDemoCall` | 3 · Show assignment and expiry, one-time presentation of generated secrets, explicit rotation/revocation, phone and browser tests |
| `app/(marketing)/team/receptionist/actions.ts` | `placeDemoCall`, `readCall`, `hangUp`, `recentCalls`, `publishToAgent`, `pointDemoLineAtLatest` | 3 · Keep per-action team check. Separate public line changes from demo assignment and future customer deployments. |
| Same team folder, `studio-actions.ts` | `loadStudio`, `openStudioAgent`, `saveStudioAgent`, `removeStudioAgent`, `startStudioTestCall`, `readStudioCall`, `stopStudioTestCall`, `ownerRecentCalls`, `setNumberAgent`, `setNumberNickname` | 3 · Preserve configuration generation, capabilities, voice catalog, preview, rate controls, test lifecycle and number binding. Require explicit target identity and post-write readback. |
| `proxy.ts`, `lib/auth`, `lib/demo`, `lib/supabase` | Clerk team/admin checks, allowlisted redirects, independent owner gates, server-only service role, demo RLS and revoked public table privileges | Keep server authorization authoritative. No browser service role or Supabase Auth. Local fixtures remain disabled on Vercel. |
| `lib/receptionist`, `lib/leads`, `lib/inquiries`, Vercel cron, Sentry and web analytics | Retell server API and SDK, signed webhooks, public and studio call paths, legacy email/provider and attribution paths, error monitoring | Keep secrets on server and avoid customer identifiers in analytics. Report sample and test traffic separately. Do not infer operational metrics from pageviews. |
| Earlier portal, payment, support, Scout, Signal, projects and Mountline OS libraries and migrations, iOS project | Historical or independent infrastructure. No active generic `/admin`, `/dashboard` or `/portal/[portalId]` page exists in this branch. | Preserve data and independent clients. Schema presence alone does not grant owner access or establish an active customer workflow. |

## Missing production capabilities and approval gates

1. **Provisioning.** Existing profile states are draft, ready and archived. Propose a durable customer workspace ID with trial, active, suspended and archived lifecycle, explicit grants and audit history. Reuse validation, UI and session checks. Never auto-convert existing prospects or grants. Copy approved configuration only, exclude demo calls, support history, credentials and counters. Retain the original demo.
2. **Routing and delivery.** Propose a verified mapping from customer workspace to dedicated inbound number, Retell agent, prompt/LLM and published revision. Enforce uniqueness, protected public/demo identifiers, explicit assignment, expected revision, readback, failure log and rollback to the last confirmed version. Reject ambiguous or unassigned customer events. Keep demo signature validation and fallback independent. New numbers, agents and costs require approval.
3. **Call records and limits.** Use separate customer calls, event deduplication, callback disposition and metering keyed to the customer workspace. Validate provider IDs against the assigned resource, handle late/repeated events, retain transcripts under a confirmed policy, and reconcile trial minutes. The current demo webhook keeps the caller suffix. Only an already available valid full callback field can support dialing. No reconstructing a number from its last four digits. Confirm consent, storage, access and deletion before collecting more.
4. **Operational gaps.** A saved notification preference is not evidence of delivery. No end-to-end summary mail worker was identified for the owner preference. Verify transfer behavior and actual prompt application per resource. Require controlled delivery, retry and idempotency checks before claiming these services are active. Demo completion currently uses an array of IDs in owner settings. Plan concurrency-safe per-call updates for production.
5. **Access and validation.** No identity migration is proposed in phase one. A future Clerk-to-owner bridge would need an approved membership mapping, re-verification, revocation and rollback design. Before any customer cutover, use two isolated tenants, a dedicated test number and sandbox agents, an email sink, sanitized webhook replay, role rejection, expired/replaced/revoked links, failure recovery, empty/offline/long states and a physical iPhone install and relaunch. Never exercise these by changing live agents or calling customers.

No database migration, production data change, vendor provisioning, authentication consolidation or new paid service is part of phase one.
