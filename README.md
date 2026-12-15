# Mountline

Mountline's public site (websites, Mountline Capture, and the AI receptionist), project inquiry pipeline, admin demo portal, and team receptionist tools. Next.js / React / TypeScript, Clerk identity, and server-side Supabase data access.

## Local development

```sh
pnpm install --frozen-lockfile
cp .env.example .env.local
# Populate the Clerk and Supabase settings for the intended environment.
pnpm dev
```

Open http://localhost:3000. Clerk's local keyless mode can render the public site without project credentials; it does not establish access to Mountline's team or customer data. Database writes need a reachable, configured Supabase project and must fail visibly when unavailable.

```sh
pnpm typecheck
pnpm test:stabilization
pnpm test:signal
pnpm test:receptionist
pnpm test:inquiries
pnpm build
pnpm lint
```

The full lint command still covers older Signal code; do not suppress errors to make a new feature appear clean. Tests use Node's TypeScript stripping support.

## Product paths

- `/`: the public homepage (Luke, in first person): websites, Google listings, and Facebook & Instagram ads for businesses around Keller, with Oak & Ember Bakery as a labeled example business. `/luke` is the page behind the printed business card, and `/receptionist` is a password-gated early-access page for the AI receptionist. All public copy lives in `content/site.ts` (and the server-only `content/receptionist.ts`). Design references and motion specs: [docs/design](docs/design/README.md). Internal QA runs live in [docs/case-study](docs/case-study/README.md).
- `/receptionist`: the full receptionist explanation, demo line, testing, pilot, and questions. Old homepage anchors (`/#pilot`, `/#trades`, …) forward here.
- `/id`: Mountline ID login for the team. No public signup.
- `/demo`: admin-only demo portal. A business profile, an on-screen call with Sam, and an owner view. After sign-in, an admin lands here. A team member who is not an admin lands on `/team/receptionist`.
- `/team/receptionist`: the team receptionist workspace.

The phone demo runs outside this repository. The only Retell integration here is the optional browser demo call (`/api/receptionist/demo-call`, off until configured; see [docs/receptionist-web-demo.md](docs/receptionist-web-demo.md)). No calendar, SMS, transfer, or call-ingestion integration is present. Follow [the receptionist setup guide](docs/receptionist-pilot.md) for reusable profiles and acceptance calls.

## Inquiry email

The form saves to `leads` through `submit_mountline_inquiry`, which also queues the owner notification and the customer confirmation in `inquiry_email_jobs`. Resend sends them; a daily Vercel Cron job (`/api/cron/inquiry-email`, `CRON_SECRET`) retries failures and handles follow-ups; `/api/webhooks/resend` records delivery, bounces, complaints, and (when configured) replies. Customer check-ins need approval unless reply detection is set up. Setup, DNS, and the end-to-end test are in [SETUP_FOR_LUKE.md](SETUP_FOR_LUKE.md).

## Deployment gates

Apply outstanding migrations in order before deploying the application (including `20260928120000_project_inquiry_email.sql`, which the inquiry pipeline requires); do not re-run applied migrations or reset a database. The existing stabilization migration adds required project/inquiry/receipt operations and closes direct public table access. The follow-up client-assignment repair fixes project creation for an assigned client. See [Supabase setup](SUPABASE_SETUP.md).

Verify the target database is active, core environment settings are populated, team identities and client assignments exist, and a controlled pilot request reaches the lead inbox. A successful local build does not verify hosted database access or the external phone agent. No secret values belong in source control.
