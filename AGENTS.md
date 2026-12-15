# Mountline Project Instructions

Mountline Studio is a real small-team website and digital systems business.

## Brand and copy
- Use "Mountline" in normal site copy. The logo is lowercase "mountline": the ridge mark plus Figtree 600 (`components/brand/wordmark.tsx`). The old triangle mark is retired except inside the rebrand notice.
- Public marketing pages (`/`, `/luke`, `/receptionist`) speak as Luke, in first person ("I", "me", "my"). Mentioning that he's 15 and lives in Keller is intentional (Luke's call); don't mention school, summer, friends, or side hustle.
- Team and demo copy keeps "we", "our", and "Mountline". Mountline ID follows docs/design/id-reference.html.
- Public copy lives in `content/site.ts` (and the server-only `content/receptionist.ts`); Luke edits it directly.
- Avoid corporate filler and AI-agency cringe.

## Architecture
- Public website: `/`
- Mountline ID login: `/id`
- Admin demo portal: `/demo`
- Team receptionist: `/team/receptionist`
- Legacy client login redirect: `/client-login`
- Clerk is the auth provider.
- Supabase stores data.
- Do not use Supabase Auth.
- Do not expose service role keys.

## Auth rules
- Public website is public.
- The demo portal is for the Mountline admin only.
- `/team/receptionist` is for Mountline team members only.
- Mountline ID is the unified account login.
- Do not show public signup.
- Do not call team tools "client login".
- Do not show the demo portal or team tools to clients.

## Current priorities
- Do not redesign the whole site.
- Make targeted production fixes.
- Add metadata/favicon/Open Graph.
- Remove unclear stats like `0` and `100%`.
- Make homepage text say "Mountline" with proper capitalization.
- Build and improve the admin demo portal.
- Add manual payment link support.
- Add simple Supabase support messages.
- Public pages follow `docs/design/` (light only, black ink, the reference HTML files are the spec). The demo portal keeps its own theme.

## Review guidelines
- Verify auth route protection.
- Verify no secret keys are exposed client-side.
- Verify public signup is not promoted.
- Verify Supabase writes have loading/success/error states.
- Verify demo portal navigation does not feel frozen.
- Verify no fake client claims, fake testimonials, or fake metrics are added.
