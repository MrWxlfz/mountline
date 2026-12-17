# One client application, four data boundaries

Decision for Phase 2. Existing owner links stay valid. A business can use an independent customer workspace only after the [data proposal](customer-data-proposal.md) and [routing proposal](retell-provisioning-proposal.md) are approved and tested.

| Experience | Identity and route | Authoritative data | Allowed operations |
| --- | --- | --- | --- |
| Public sample | Anonymous, /sample | Bundled examples and component state | Explore, filter and simulate. No workspace requests, real phone links, customer events or durable edits. The public Sam test is a separate disclosed interaction. |
| Personalized sales demo | /o/[slug], current invitation or passcode, signed path-scoped ml_owner session | Existing demo profiles, owner access, calls and support records | Real tests on the shared demo system, callback tracking, pause, preferences, notes and business configuration. Clearly marked examples have no action authority. |
| Trial, proposed | /w/[slug], dedicated customer grant and independent signing audience | Customer workspace ID, trial dates and usage, dedicated routing and customer history | Time-limited live handling after explicit provisioning. Reject missing or expired dates. Route to the agreed fallback at expiry. |
| Production, proposed | Same customer route and ID, explicitly activated | Same customer storage, audit and routing | Retain the customer's own trial history, mark the transition date, exclude trial traffic from production reporting by default. Never import demo history. |

## Server boundary

The route selects the repository. No client parameter, matching email, matching slug, query string or mutable demo flag can switch repositories. A public sample cannot produce a server scope. The owner adapter authenticates the signed cookie, rechecks the current grant and profile on every read and command, then binds an immutable namespace and ID. A trial and production share the customer namespace. Sales demos have a separate namespace even if IDs collide. Provider code returns the common workspace projection and receives scoped commands. The inbox consumes the projection, never a profile record, token, prompt, service key or vendor credential. An unavailable provider must deny access. There is no customer route or substitute demo until provisioning exists.

Retain the existing Clerk allowlist plus bound active admin role, team authorization, audited invite exchange, passcode throttling, revocation and session expiration. Clerk sign-in alone grants no owner access. Never use Supabase Auth. Authenticated previews must also use separate data and cookie secrets. Local fixture mode is an independent in-memory test environment and cannot run on Vercel.

## Phase 3 operations

1. Admin creates a business manually in draft. Choose a new sales demo or a customer record explicitly. A duplicate copies reviewed business facts only. Never copy grants, sessions, phone assignments, history, callback state, tokens or recipients.
2. Give the console separate demo and customer selectors. Show the current shared line assignment and expiry independently of dedicated lines. Record the actor for lifecycle, invitation and configuration commands. Staff preview must recheck Clerk admin authority, identify the selected tenant and be read-only, with no owner cookie, contact action or webhook write.
3. Reveal newly generated invitation material once. Store hashes only. Show status, expiry and first use, regenerate atomically and invalidate prior access. Do not log bearer links. Revoke grants and halt inbound handling on archive. Keep records until a separately approved retention decision.
4. Activate trial or production only after dedicated provisioning and acceptance. Do not infer entitlements from seven-day demo access, a delivered invitation, successful sign-in or a draft save. No billing dependency.

## Current limitations

Only personalized demo storage exists for authenticated owners. The current list query returns the latest 30 records per profile. Store-backed test calls count toward the demo inbox. Public examples do not. A masked number cannot be reconstructed from its last four digits. Only an explicitly stored full callback number can be called. A saved preference does not prove notification delivery, transfer, agent deployment or a live line. Use recorded outcomes and callback flags where present. Older ended calls without structured analysis remain in the follow-up queue. The reader shows “Call ended” for those records and leaves missing summaries explicit.

See the [route inventory](migration-matrix.md) for the existing surfaces. Physical iPhone installation, a separate test data project, development Clerk sign-in, controlled vendor ingestion, revocation during an open session and recovery from deployment failure are release checks.
