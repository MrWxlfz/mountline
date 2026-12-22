# Release candidate validation

**Production remains on hold.** Review [draft PR 24](https://github.com/MrWxlfz/mountline/pull/24) as one change. See the [deployment sequence, rollback and manual acceptance checklist](release-candidate.md).

## Hosted evidence · 19 December 2026

The operator was a synthetic Clerk Development user in a separate development organization. Only the release-candidate branch received the new staging variables. The dedicated Ecliptic Labs project `mountline-staging` in us-east-1 was empty at creation and quoted at $0 per month. All nine scripts listed in `scripts/release-db.mjs` were applied there. No live customer records, mailbox credentials, public Sam agents, shared phone numbers or production migrations participated.

| Check | Evidence |
| --- | --- |
| Access | Anonymous Console requests reached Clerk. Password, development device verification and the required organization task completed. With the exact staging allowlist ID and active database membership, Console opened. Deactivating membership returned 404 in the same session. The team route redirected to access restricted. |
| Configuration | On preview `bef7ba3`, Console created a synthetic business and saved a greeting, hours, services, FAQs and after-hours instructions. Reload preserved revision 1. Missing Retell resources blocked verification and activation. |
| Isolation | No public staging table lacked RLS. Neither browser role had CRUD rights on those tables or execution privileges on the dedicated customer and demo write RPCs. A different workspace address showed the entry screen. |
| Owner | To exercise the paid lifecycle with zero live resources, a service-role fixture supplied a fictitious binding to the staging verification RPC. It had no provider registry entry. Console activated that isolated record and issued an invitation. The owner enrolled, signed out, failed a consumed-link replay, and signed in by password. A fresh host accepted the password after the test grant creation timestamp was moved back 14 days. |
| History | The staging RPC accepted synthetic admission, end and analysis events. Repeated analysis produced one call. A missing optional outcome initially broke the inbox. Preview `d5580b9` displayed the unchanged record, summary and transcript after redeployment. The owner completed and reopened it across reloads. Console showed the pending callback and transcript. |
| Suspension | Console suspension revoked the signed-in owner and rejected another password sign-in. Both synthetic workspaces ended suspended with zero active grants. Both operator preview sessions were signed out. The staging membership was set inactive to retire test access. |
| External limits | The hosted fixture tests database and browser behavior only. The signed HTTP contract and SMTP handoff were exercised on loopback. Carrier behavior, live Retell readback, actual inbox receipt and physical iPhone acceptance remain open. |

For another operator session, use a verified, controlled development identity with no public test alias. Bind that identity in both the branch allowlist and staging membership before reactivating access. Never share the synthetic user or its credentials. [Clerk test addresses](https://clerk.com/docs/guides/development/testing/test-emails-and-phones) are for development only.

## Hosted transaction checks

Two independent PostgreSQL workers per case ran via temporary self-unscheduling pg_cron jobs. Each held its transaction for two seconds after the operation. The staging-only results table `rc_validation.races` records the worker PID, start, finish and sanitized outcome. Each pair had two distinct PIDs and overlapping intervals. No jobs remained. The synthetic demo was archived and its shared assignment and invitation were released.

| Simultaneous actions | Observed outcome |
| --- | --- |
| Two demo line assignments | Both serialized. Exactly one active assignment remained. |
| Two demo invitation rotations | Both serialized. Exactly one unrevoked grant remained. |
| Two customer invitations on one version | One committed. One stale edit was rejected. |
| Customer rotation and revocation | Rotation won. Revocation reported stale. After a refresh the explicit revoke succeeded. Always recheck status after a conflict. |
| Two calls for the last minute of trial allowance | One admission and one rejection. |
| Two completions for one callback | One state change. The second action detected the conflict. |
| Two claims on one notification | One recipient returned. The other worker skipped. The simulated handoff was closed as uncertain. |

Recheck in the staging project only.

```sql
select test, count(distinct pid) as connections,
       max(started) < min(finished) as overlap,
       array_agg(outcome order by worker) as results
from rc_validation.races group by test order by test;
```

## Proposed test line · approval required

Use one isolated Retell workspace and API key, one published voice agent with one dedicated response engine, one Retell platform voice, a US local Twilio number and one included concurrency slot. Pin the approved agent version, voice, prompt digest and three analysis fields. Configure signed inbound and terminal webhooks with narrowly scoped access to the protected preview. No SMS, transfers, external tools, extra concurrency, fallback destination or knowledge base add-on. See the [provisioning and recovery checks](dedicated-receptionist.md).

| Component | USD list price |
| --- | ---: |
| Local phone number | $2.00 per full month |
| Voice infrastructure | $0.055 per minute |
| Retell platform voice | $0.015 per minute |
| GPT-4.1 mini, standard tier | $0.013 per minute |
| US Twilio telephony | $0.015 per minute |
| GPT-5.6 Terra post-call analysis | $0.0208 per analyzed call |

[Retell pricing](https://www.retellai.com/pricing) gives **$0.098 per connected minute plus $0.0208 per analysis** with this configuration. There is no separate idle agent fee. One full month and one 60-second analyzed call would cost **$2.1188** at list price, before tax, credits or discounts. A three-minute call instead would bring the total to **$2.3148**. These examples assume a short prompt within 4,000 tokens and no transfer. [Usage rules](https://docs.retellai.com/accounts/billing-exceptions) include a ten-second minimum for qualifying dynamic greetings and possible long-prompt adjustments. [Billing](https://docs.retellai.com/accounts/billing) can prorate the first month and require prepaid credits. Check the actual balance and checkout terms before an approval decision. No purchase, credit top-up, line activation or live call is authorized by this estimate.
