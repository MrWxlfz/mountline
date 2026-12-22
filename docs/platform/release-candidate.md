# Mountline release candidate

**Release hold.** Review the single draft from `codex/mountline-release-candidate` against `main`. It contains the preceding creative, owner and console branches. Do not merge the four PRs independently. Each release step below is a plan, not authorization to deploy. [Hosted staging validation](staging-validation.md) uses a dedicated synthetic project. No production SQL has run.

## Operator journey

1. Open **Console → Businesses → New business**. Reserve an independent address, then select the business and **Manage workspace**. Never copy a sales grant, phone assignment or call record into the customer schema.
2. Save the greeting after the fixed AI and recording disclosure, business hours, services, answers and after-hours instructions. Record an owner email only after confirming it with the owner. The saved revision is visible separately from the verified revision.
3. Complete the [dedicated provider checklist](dedicated-receptionist.md). **Verify and apply** checks an existing dedicated route and pins the current business revision. This does not create resources, publish a prompt or demonstrate a successful phone call. A failed check stops new admission on the bound line. Correct the resource or save a corrected revision and verify again.
4. Start a trial with an explicit duration and allowance, or activate a ready production business. Verification must be recent (15 minutes). Use **Issue invitation** and privately copy or share the link. The backup code is separately revealed. Confirm the destination before sharing. No automatic invitation email is sent.
5. An invitation opens `/w/<slug>`. The secret travels in a URL fragment and is removed before explicit exchange. Only digests are stored. The signed, path-scoped HTTP-only customer cookie uses a separate signing context from `/o`. Trial links and codes last up to seven days or until trial end. Production invitations are for one enrollment within seven days. The owner sets a 15–128 character password. Enrollment consumes both the link and backup code under the workspace lock. The owner can then use **Sign in with a password** at the same address after each 24-hour session. Server-side verification uses salted scrypt and five attempts per workspace and requester per 15 minutes. A password reset requires an identity check by the operator and **Replace invitation**. Replacement, revocation, suspension, archive and trial conversion invalidate previous grants and sessions. Never send a replacement to an unverified contact.
6. Owners can review calls, open a transcript, complete, undo and reopen callbacks, pause admission, submit settings for verification, opt into email and submit support requests. Search filters the current page. History uses a workspace and lifecycle scoped cursor. Only an explicit supported callback number from a production provider event can create a telephone link. No dialing in staging.
7. The console prioritizes failed and uncertain delivery over newer successes. **Accepted** means SMTP acceptance only. Each call has one outbox row and one stable Message-ID. A worker after the response retries transient rejections or pre-connection failures after 2 and 8 seconds, capped at three attempts total. A credentials failure requires correction before manual retry. A permanent rejection stops delivery. Never automatically resend an ambiguous handoff. Claims older than two minutes become uncertain and require reconciliation with the mail log. Interrupted queued jobs resume on the next terminal event or business detail visit, up to four per sweep. There is no always-on scheduler. Check the outbox for any older unresolved alerts.
8. **Suspend** stops new admissions and owner access. It does not hang up in-flight calls. Delayed events settle only against their original admission. **Activate** after a trial starts a separate production history and requires a fresh invitation. Resume a suspended trial only within its original limits. Archive retains history and the reserved address.

## Reproducible local rehearsal

Use Node with type stripping, the project's existing dependencies and installed Chrome. Start from a clean build. Browser tests bind loopback with synthetic fixtures. Do not set fixture flags in hosting.

```sh
npm run build
npm run typecheck
npm run lint
npm run test:stabilization
npm run test:demo
npm run test:receptionist
npm run test:signal
node scripts/verify-console-db.mjs
node scripts/verify-release-db.mjs
node --experimental-strip-types scripts/verify-public.mjs
node --experimental-strip-types scripts/verify-workspace.mjs
node --experimental-strip-types scripts/verify-console.mjs
node --experimental-strip-types scripts/verify-release.mjs
```

The last suite runs the application, a disposable PostgreSQL engine, a limited PostgREST adapter, simulated provider reads, signed synthetic events and an SMTP capture server on local ports 3540–3542. It checks verification failure and recovery, invitation exchange, replay, mail deduplication, transcript, durable callback changes across reloads, operator visibility, grant replacement, backup code and suspension. Nothing in this test proves external delivery or carrier routing. PGlite serializes connections. The hosted validation uses separate PostgreSQL worker sessions to check contention.

## Hosted staging sequence

1. Confirm the Supabase organization, current cost and available quota. Use a new dedicated project only. Obtain separate approval for charges. Never link it automatically to every Vercel environment. Confirm project, credential audience, region and rollback owner. Use a protected nonproduction preview with branch-specific overrides and remove access to inherited live credentials. Do not reuse production data or secrets.
2. For a clean, empty staging project only, apply [empty-project.sql](../../supabase/staging/empty-project.sql) to create the minimum admin table and a foreign-key placeholder for Signal. Then apply `20261215180000_demo_portal.sql`, `20261215203000_demo_portal_v2.sql` and `20261216120000_owner_invite_and_app.sql` from `supabase/migrations`. These files bootstrap staging only. Do not seed live records. Then run the five reviewed changes below in order. Refresh the REST schema cache and check grants, RLS and denial of anonymous and authenticated access.
3. Scope Clerk's matched development keys, `MOUNTLINE_PREVIEW_SUPABASE_URL`, `MOUNTLINE_PREVIEW_SUPABASE_SERVICE_ROLE_KEY` and a freshly generated `MOUNTLINE_PREVIEW_OWNER_SECRET` only to the RC preview. Authorize a separate synthetic development admin, complete required Clerk session tasks and set `MOUNTLINE_STAGING_ADMIN_CLERK_USER_ID`. Insert its exact verified Clerk ID with role `admin` and status `active` only in the staging `team_members` table. Production allowlists and the deleted unprivileged tester are ineligible. Normal team tools remain unavailable to preview identities.
4. Set `MOUNTLINE_STAGING_CUSTOMERS=1` and rebuild the protected preview. Test admin, owner and anonymous boundaries. Stage notification tests require a dedicated test Purelymail account in `STAGING_SMTP_USER` and `STAGING_SMTP_PASSWORD` and a fixed synthetic `STAGING_NOTIFICATION_SINK`. No other staging recipients are used. Leave unset until authorized. Use the dedicated Retell plan before any controlled live test. Keep deployment protection in place and arrange narrowly authenticated provider access to the signed endpoint.
5. Before sign-off verify no production, shared or public resource was touched. Record build SHA, staging project, result, timestamp and operator. Never attach private links, codes, secrets or caller information to the PR.

## Production sequence after explicit approvals

| Order | Gate and action |
| --- | --- |
| 1 | Freeze the reviewed SHA. Rehearse restore and capture a verified database backup, current grants and last working deployment. Review the migration diff against the actual database. Check active grants and dial-in assignments for conflicts. Stop on drift. |
| 2 | Obtain production SQL approval. Apply [customer-workspaces.sql](../../supabase/staging/customer-workspaces.sql), [release-candidate.sql](../../supabase/staging/release-candidate.sql), [demo-transactions.sql](../../supabase/staging/demo-transactions.sql), [owner-renewal.sql](../../supabase/staging/owner-renewal.sql) and [alert-recovery.sql](../../supabase/staging/alert-recovery.sql) once. Keep all staging bootstrap files out of production. The new demo RPCs must exist before deploying the new console. Verify service-role operation and denied browser access. |
| 3 | Obtain separate deployment approval. Drain conflicting demo writes during cutover. Deploy the reviewed build with customer activation disabled, verify existing public Sam, inquiries, Clerk, owner paths, demo links, team tools and webhook handling. Check that the production build contains no fixture or development credentials. |
| 4 | After vendor and onboarding approval configure isolated production credentials and registry. Set `MOUNTLINE_CUSTOMERS=1` only for the approved deployment. Keep each line inactive until the per-business checks pass. Validate one authorized business and check alerts and admission records before proceeding. |

## Rollback

- Suspend affected workspaces first. Keep the signed event receiver available until admitted calls settle. Check unmatched admissions, outstanding callbacks and alert claims. Revoke affected grants, preserve previous settings and retain the audit trail.
- For a configuration issue, restore the previously reviewed provider binding and save the prior known-good business content as a new revision. Reverify before resuming and issuing new access. Never route a failed line to the public or shared agent.
- For an application rollback, stop new traffic on dedicated lines, preserve provider events for controlled replay, disable customer flags and restore the previous approved deployment. Confirm existing demo routing and grant status. The previous build uses the older demo write path. Avoid concurrent assignment or rotation during rollback.
- Leave additive tables and RPCs in place. Do not drop data or run destructive down migrations. Use the verified backup only under a separate recovery decision with a reconciliation plan for events received since backup.

## Remaining manual acceptance

- [x] Hosted Clerk admin succeeds.
- [ ] Repeat negative access cases before release. Inactive, pending, non-admin and unrelated identities fail. Verify owner credentials cannot open console or team routes.
- [ ] Two synthetic tenants, identical demo/customer slug, mismatched cursors and IDs. Verify PostgREST grants and history after redeployment.
- [x] Use concurrent connections for rotation, revocation, line assignment, callback conflicts and simultaneous trial admission.
- [ ] Exercise a short trial, exhaustion, expiry, delayed analysis, pause, suspension, reactivation and promotion. Verify no demo or trial calls enter production history.
- [ ] With explicit authorization, use a dedicated test line for a controlled call. Check disclosure, business information, fallback, consent, callback number, transcript, summary, notification receipt and completion from a second device. Do not dial synthetic numbers.
- [ ] Test the approved staging mail sink including failure and uncertain delivery. Confirm notification preferences and support visibility.
- [ ] Check physical iPhone Safari and installed PWA behavior, safe areas, keyboard, sharing, re-entry after revocation, dark/light/system, VoiceOver, focus, reduced motion and long transcripts.
- [ ] Confirm retention of callback numbers and transcripts, owner password recovery, operational recovery ownership, costs and all production approvals.
