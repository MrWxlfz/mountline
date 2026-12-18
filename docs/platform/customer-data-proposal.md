# Customer storage proposal · approval required

The [Phase 3 staging prototype](../../supabase/staging/customer-workspaces.sql) was validated in disposable local PostgreSQL only. It is outside the migration queue. No production or hosted database has been changed. Keep the demo schema and historic data intact. See the [review and release checks](phase-three.md).

| Proposed relation | Minimum constraints and purpose |
| --- | --- |
| workspaces | UUID primary key, unique normalized slug, business name, timezone, optional brand, draft / trial / production / suspended / archived, version, trial start and end, allowance, activated and archived timestamps. Trial requires ordered dates and a positive allowance. |
| workspace_access | Workspace foreign key, random grant ID, token digest unique, slow salted passcode hash, expiry, first use and revocation. Separate failure counters keyed by workspace and hashed requester. Distinct cookie name, path, signing key and audience from /o. |
| workspace_settings | Workspace and revision key, validated editable fields, recipient preferences, saved actor and timestamp. Private advanced settings and vendor deployment state live separately. |
| workspace_lines | Stable owner, unique dedicated phone and agent identifiers, approved fallback, last verified deployment revision and status. Reject shared and public identifiers. |
| workspace_calls | Immutable workspace and line foreign key, unique vendor call ID, lifecycle at ingestion, times, duration, outcome, summary, transcript, callback evidence and state. Composite foreign keys prevent cross-tenant line references. Restrict full-number retention and recording access to approved uses. |
| workspace_support and workspace_events | Tenant-scoped support history and append-only operator, access, deployment and lifecycle audit events. Redact secrets and call content from operational logs. |

Deny direct anon and authenticated table access with RLS and grants. Use existing server-only service access after explicit application authorization. Scope every statement to a server-resolved workspace. Use transactions for grant rotation, conditional callback updates, line reservation, activation and archive. Index tenant plus call timestamp and pending callbacks. Use cursor pagination for customer history. Deduplicate vendor events and record billable time once per completed call.

## Review and rollout

1. Review retention, disclosure, trial caps and fallback policies with the operator. Snapshot current schema and policies. Validate additive changes against a disposable project with synthetic records, including identical slugs in both namespaces.
2. Test denied anonymous queries, conflicting tenant IDs, replay, expiration, competing rotations, stale revisions, idempotency and archive races. Route activation stays off. No copying real profiles into test.
3. After explicit production approval, apply additions, run read-only checks, provision one authorized business manually and verify its own line. A conversion may copy reviewed, allowlisted business information only, into a new ID with new grants and routing. Do not backfill sales activity.
4. If checks fail, disable customer entry and routing, restore the approved fallback, revoke the new grant and preserve records for diagnosis. No destructive rollback or changes to existing demo tables.
