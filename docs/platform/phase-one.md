# Phase 1 review

The [migration matrix](migration-matrix.md) records the production baseline and the decisions needed before onboarding live customers. The [design system](../../DESIGN.md) documents the approved composition, interaction and accessibility rules. This phase changes the public site, sample experience and sign-in presentation. The existing authenticated workspace and console remain in service.

## What to review

| Path | Review task |
| --- | --- |
| `/`, `/luke` | Check the Lake Grapevine photograph and founder portrait, use the navigation and download Luke’s contact card. |
| `/receptionist` | Switch among three scenarios. Follow a call to the sample inbox. The phone button opens the AI and recording notice. The link inside the dialog is a real number. Do not dial it during automated checks. |
| `/websites`, `/websites#google`, `/google-business-profile` | Compare website and listing views, inspect scope and FAQs, and check which interest is selected on the inquiry form. |
| `/work`, `/work/<concept>` | Open Mountline’s working pages or one of eight independent concept sites. Six additional published concepts open on separate hosts. The gallery does not claim a client relationship or measurable business results. |
| `/contact`, `/privacy`, `/inquiry/stop/[token]` | Check multi-interest fields, conditional trade, required message, privacy and a deliberate POST to opt out. Opening a link does not unsubscribe anyone. |
| `/sample/overview`, `/sample/calls`, `/sample/calls/maya` | Search, filter, inspect a transcript, complete, reopen, undo and simulate pausing Sam. The sample uses fictional records in memory. Only the appearance preference survives reload. No telephone links or tenant APIs. |
| `/id`, `/demo/sign-in`, `/no-account`, `/access-restricted` | Real Clerk entry, fallback and account states. Team credentials stay separate from business access. |
| `/o/[slug]`, `/o/[slug]/i/[token]` | The existing passcode and invitation actions use the shared identity frame. Issuance, verification, cookie scope, expiration, revocation and redirects retain their original handlers. |

The new service, gallery and sample paths supplement the existing route inventory. The development comparison routes still reject production requests. Public analytics allow only marketing pathnames and strip query strings and fragments. Private, invitation, opt-out, concept and sample routes are excluded.

## Asset provenance

- [Lake Grapevine](https://commons.wikimedia.org/wiki/File:Lake_Grapevine_(52551182908).jpg) by Shiva Shenoy, [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/). Cropped with a gradient overlay. A visible caption leads to the license and attribution on the homepage.
- [Bakery photograph](https://unsplash.com/photos/PlwaAywFII0) by Balint Mendlik under the [Unsplash License](https://unsplash.com/license). The service pages credit the photographer too. The founder portrait is the existing local Mountline asset.
- Portfolio images are browser captures of this repository’s pages. Concept photography uses the public Unsplash images referenced in the concept components. Dog portraits are identified as illustrative. They do not represent a business’s customers. The original generated streetscape stays in the development comparisons only.

## Repeatable checks

Run `npm run build`, `npm run typecheck`, `npm run lint`, `npm run test:stabilization`, `npm run test:demo` and `npm run test:receptionist`. Then run `node --experimental-strip-types scripts/verify-public.mjs` with local Chrome installed. The script launches its own Next server on localhost port 3492 with the repository’s in-memory fixtures. It blocks off-origin browser requests, allows POST only on the test business’s owner routes and shuts down the child server. Do not enable fixture mode on a hosted environment.

- The browser suite covers five widths from 320 to 1366 pixels, dark device appearance on the light site, reduced motion, mobile navigation, the call disclosure, a fictional transcript, selection and search, completion and reopening, appearance persistence, and conditional inquiry fields. It checks that GET does not exchange an invite, that explicit exchange and passcode actions create HTTP-only sessions, and that the other business still requires entry.
- Local production-mode routes were also checked without fixtures. Signed-out requests to the team line and studio redirected to ID. The legacy dashboard address redirected to the demo portal, which required sign-in. Development previews returned 404. A contact success query could not enable fixture behavior.
- Browser review used Chrome and WebKit, including 1440 × 950 desktop and 390 × 844 phone renders. Automated WCAG A/AA checks on the main public, sample and fixture owner entry states identified a device-dark contrast issue on the contact choices. The corrected scan passed. Automated checks do not establish full accessibility compliance.
- Local Clerk initialization returned HTTP 400 with `origin_invalid`. The page presents a retry after a delayed connection. No production origin, credentials or authentication rules were changed. Confirm successful Clerk access on a permitted test domain before release. No real email, customer call, live receptionist configuration or production data changes were used in testing.

## Release gates

1. On a permitted non-production Clerk origin, verify team password, code, MFA, provider handoff, fallback, sign-out, non-member denial and safe redirects. Recheck expired and revoked invitations and active session invalidation on a disposable staging tenant.
2. With controlled recipients and isolated rate-limit records, verify confirmation, staff notification, delivery failure, duplicate protection and opt-out. The mounted form uses the existing Sam request flow. The older inquiry worker is a separate path. Decide how to reconcile them before promising consolidated reporting.
3. On a physical iPhone, repeat in Safari and as a Home Screen app. Check portrait and landscape safe areas, keyboard avoidance, passcode paste and autofill, Zoom and Larger Text, VoiceOver labels and focus return, appearance changes, Reduce Motion, background and resume, offline retry and expired sessions. Confirm the right workspace icon and launch screen after installing two disposable businesses. Never use a real customer link for a screenshot.
4. For later phases, approve the workspace, grants, routing, metering and audit design in the matrix. Use isolated test agents and numbers to validate signed event delivery, duplicate handling, tenant rejection, transcript and callback persistence, configuration deployment failure and recovery. Verify that public Sam and the shared sales line remain unchanged. No production migration, resource creation, merge or production deployment is part of this review.
