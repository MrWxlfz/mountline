# Phase 2 review

The owner application uses the existing signed sessions, scoped Supabase store and owner server actions. Sales demos are the only provisioned owner workspace type today. The [workspace architecture](workspace-architecture.md) defines the separate customer boundary. The [database proposal](customer-data-proposal.md) and [Retell proposal](retell-provisioning-proposal.md) require independent approval before implementation or provisioning.

## What changed

| Surface | Data and behavior |
| --- | --- |
| Overview | Timezone-aware greeting, status polling, outstanding callbacks, recent activity and a separate fictional example group when useful. |
| Calls | Search the latest 30 records returned by the current store. All calls, Call back and Done filters. Desktop selection, mobile dialog, existing detail links, keyboard movement, call summary and transcript. Examples are clearly labeled and excluded from counts, mutations and phone links. |
| Callbacks | Validate the current grant and call membership again on the server. Update the existing owner state, check for concurrent changes, revalidate, reopen or undo. Telephone links require an explicit full number on a non-fictional record. No reconstruction from masked digits. |
| Receptionist | Keep pause confirmation, greeting and fixed AI disclosure, hours, FAQs, services, voice, personality, after-hours and transfer settings. A save updates the workspace. No new agent publication or transfer support is implied. |
| Settings | System, light and dark appearance on this device. Existing notification preferences, support messages, install help, privacy, business details and sign-out. Email receipt is not implied by a saved setting or note. |
| Access | Owner invite GET remains read-only. Explicit exchange or passcode sets the existing signed cookie. Current access, profile, slug, expiry, archive status and grant ID are checked on reads and commands. Clerk team and admin routes remain separate. |

## Isolated review

The branch preview refuses production Clerk keys on protected routes. The matching Clerk development publishable key and secret are scoped to `codex/mountline-client-workspace` in Vercel Preview. Production settings are unchanged. Rebuild after any key change. Check ID, fallback sign-in, second factor if enrolled, sign-out and denied tool access with a development identity. Recreate the overrides explicitly on any new review branch. No public sign-up. A development identity cannot use the ordinary team email fallback or admin allowlist.

Hosted owner review needs a separate disposable Supabase project with synthetic data, the existing demo schema and branch-only `MOUNTLINE_PREVIEW_SUPABASE_URL`, `MOUNTLINE_PREVIEW_SUPABASE_SERVICE_ROLE_KEY` and `MOUNTLINE_PREVIEW_OWNER_SECRET`. Do not copy production credentials or records. No such project was verified or provisioned here. Preview API traffic, contact delivery and support mail are disabled. A missing dependency must stay unavailable. Never enable the local fixture switch in a hosted environment.

The local review uses the same sign-in page, HTTP-only session, repository interface, server actions and UI. Its in-memory records are fictional and reset on restart. After a build, run `node --experimental-strip-types scripts/verify-workspace.mjs` and `node --experimental-strip-types scripts/verify-public.mjs`. Both start their own loopback servers. For visual review use `DEMO_PORTAL_FIXTURE=1 DEMO_FIXTURE_WORKSPACE=1 DEMO_DIAL_IN_ENABLED=1 VERCEL="" VERCEL_ENV=development npm run start -- --hostname localhost -p 3478`. Use the local-only dental passcode from `lib/demo/fixture-owner.ts` at `/o/keller-family-dental`. This mode includes admin fixtures, so bind only to loopback.

## Validation and outstanding release gates

- Build, type checking, design checks, lint, demo, receptionist and stabilization suites. Browser tests cover signed access, cross-business rejection, session revocation, sign-out, invitation exchange, callback persistence, appearance, filters, protected details, saving and support. Retell-shaped events use the parser and reducer locally. No live webhook, email, phone call or configuration deployment.
- Review Chromium at 390, 768, 1280 and 1440 pixels in both appearances. Inspect long names, loading, empty, error and transcript states. Test WebKit over local HTTPS with secure cookies. Use a keyboard and reduced motion. Automated checks supplement a manual screen reader pass.
- Before release, verify successful Clerk development login on an approved preview domain and persistent owner workflows against an isolated Supabase database. Check expired and rotated grants, concurrent saves from two devices, webhook retries, staged routing, transfer fallback and notification delivery. Keep live credentials out of the test environment.
- Physical iPhone acceptance still requires Safari and installed standalone testing. Check an invitation from Messages, passcode paste, Home Screen launch, signed session persistence, Dynamic Type, VoiceOver, Reduce Motion, dark and light transitions, notch and home indicator, keyboard dismissal, background resume, offline recovery, long transcript scrolling, revoked access and sign-out. Use an approved test line for any dialing check.
- No dedicated customer tables, routing resources, billing, paid dependencies or production changes. The Phase 3 console must use the scoped grants and separately reviewed lifecycle, never convert a demo row into a customer.
