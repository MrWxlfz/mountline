# Mountline Console · Phase 3

The console extends the existing admin, team and owner applications. Customer activation stays off. The [customer schema](../../supabase/staging/customer-workspaces.sql) ran only in disposable local PostgreSQL, outside the deployment migration directory.

## Review map

| Destination | Operations and boundaries |
| --- | --- |
| `/demo` and `/demo/new` | Search current and archived sales demos, see the shared assignment and expiry, or create a demo. |
| `/demo/[id]` | Profile, hours, services, FAQs, sample callers, Sam settings and activity. Duplicate, reset, archive or delete. Manage dial-in and browser tests. Issue, copy, share, regenerate and revoke owner access. The shared line uses a standard disclosure and the selected business brief. |
| `/demo/[id]/preview` and its `calls` child | Read-only owner overview, filters, details and transcript. Fresh admin check, no owner cookie, grant creation, dialing or callback edits. |
| `/demo/businesses` | Reserve, revise and archive drafts. Inspect lifecycle, trial terms, line, grant status and saved versus verified revisions when available. Never convert sales records in place. |
| `/demo/calls` and `/demo/requests` | Filter by sales, trial or production and business. Search the current page. Inspect a row or open mobile details. Dedicated calls require a business and page by a cursor scoped to workspace and audience, ordered by time and UUID. Pages show 25 records and request one extra to detect more. Demo and support queries use bounded ranges. |
| `/demo/receptionist` | Authorized team members retain Studio, test line and staff simulator access. Voice, prompt, settings, browser tests, calls and number assignment keep the team gate. Local Studio edits are unsaved. |
| `/demo/settings` | Inspect configuration without credential values. Presence checks cannot establish live connectivity. |

System, light and dark choices persist across the console and owner app on this device. Marketing remains light.

## Hosted staging requirements

1. Scope a matched Clerk development key pair to the intended preview branch. Complete required Clerk account tasks. The disposable unprivileged user used for access denial checks was deleted.
2. Use a dedicated nonproduction Supabase project with the existing team and sales schema and synthetic records. Configure `MOUNTLINE_PREVIEW_SUPABASE_URL`, `MOUNTLINE_PREVIEW_SUPABASE_SERVICE_ROLE_KEY` and an independent `MOUNTLINE_PREVIEW_OWNER_SECRET` in protected preview storage.
3. Authorize a distinct development administrator via `MOUNTLINE_STAGING_ADMIN_CLERK_USER_ID` and a matching active admin row in staging `team_members`. The exact Clerk ID must match both. Preview admin access does not grant team Retell access.
4. Only in isolated staging, validate the schema and PostgREST relationships before enabling `MOUNTLINE_STAGING_CUSTOMERS=1`. Disable the flag to withdraw customer storage. Confirm ordinary users and unrelated owners cannot access console data.

## Retell operations

Studio checks agent ownership, prompt sharing, protected public and sales identifiers and current number bindings. Reserve other protected IDs and E.164 numbers with `MOUNTLINE_RESERVED_RETELL_AGENTS` and `MOUNTLINE_RESERVED_RETELL_NUMBERS` (comma separated) until a dedicated registry is implemented. Review split routing in Retell.

A saved profile does not deploy an agent. Reopen the agent after uncertain writes, compare the returned prompt, voice, greeting and configuration and verify both number directions. The prompt may succeed while the agent update fails. Reconcile the existing draft before creating another. Even a matching remote draft cannot prove which version answers a call.

## Validation and remaining work

Run `npm run build`, `npm run typecheck`, `npm run lint` and the `test:demo`, `test:receptionist`, `test:stabilization` and `test:signal` npm suites. Run `node scripts/verify-console-db.mjs` for a fresh PGlite database with no external connection. Run `node --experimental-strip-types scripts/verify-console.mjs` and the corresponding `verify-workspace.mjs` and `verify-public.mjs` scripts against the local build.

- Database tests cover denied browser roles, duplicate slugs, stale drafts, archive, tenant and audience constraints, protected routing, duplicate events and 73 calls sharing a timestamp across cursor boundaries.
- Review includes Chromium at 390, 768, 1280 and 1440 pixels, selected mobile WebKit screens, both appearances, reduced motion, keyboard navigation, loading, long names, empty data and recovery. Automated accessibility scans covered eight views at two sizes. Physical iPhone Safari and installed PWA checks remain open for safe areas, keyboard avoidance, focus, scrolling, sharing, return navigation and session expiry.
- Exercise hosted staging sign-in, expired and revoked sessions, concurrent invitations and shared-line changes before release. Existing sales rotation and assignment use multiple operations. Validate recovery and serialize competing changes before relying on them under concurrency.
- The current owner app still uses sales grants and its recent-call window. Dedicated customer grants and sessions, signed webhook ingestion, trial usage accounting, activation, routing reconciliation, rollback and retention remain separate release work. Follow the [database plan](customer-data-proposal.md) and [Retell plan](retell-provisioning-proposal.md). Use separately authorized resources for a controlled call, retries and callbacks. No live calls, provider changes, purchases or production migrations were part of this review.
