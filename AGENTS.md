# Mountline Project Instructions

Mountline Studio is a real small-team website and digital systems business.

## Design system (read first)
- `DESIGN.md` at the repo root is the single source of truth for type, spacing, color, radii, motion, components, accessibility and copy. Read it before any UI or copy change.
- Use tokens from `styles/tokens.css` and primitives from `components/system/`. Don't add colors, font sizes, radii, shadows, durations or breakpoints in page code. `npm run check:design` fails the build on those, on arbitrary Tailwind values (`text-[13px]`, `bg-[#…]`, `p-[7px]`, `rounded-[…]`), on `style={identifier}` and spread or computed inline styles, on off-scale utilities (`text-xs`, `rounded-full`, `shadow-*`, `p-1.5`), and on inline styles that set design values. The allowlist is only `scripts/design-token-allowlist.json` (token sources, plus `transform`, `opacity`, and CSS variables). Legacy files still excluded are listed there; don't add a new screen to that list to make it pass.
- The violet/burgundy gradient (`<Liquid />`) is retired from marketing, dashboards and sign-in. It is not a decoration.
- Green (`--live`) means live/active only. Red (`--danger`) means destructive or error only.
- Copy follows DESIGN.md §9: plain English, sentence case, verb-first labels, Sam's real capabilities only, the approved "Try Sam free during early access." wording, no testimonials, stats or guarantees. The demo disclosure says "fictional HVAC business", not a pretend company. Don't promise a response time.
- Public marketing pages speak as Luke, in first person. Mentioning that he's 15 and lives in Keller is intentional; don't mention school, summer, friends, or side hustle. The client app and admin say "we" for Mountline. Public copy lives in `content/site.ts`; client-app copy lives in `content/app.ts`.
- The logo is lowercase "mountline": the ridge mark plus the wordmark SVG in `components/brand/wordmark.tsx`. Figtree is not a page webfont. The old triangle mark is retired. Pills are retired; buttons are rounded rectangles.
- Change the system by editing DESIGN.md first, in its own commit, with the reason.
- Public marketing UI is light. Application UI uses the same system, keeps light and dark appearance, and ships with screenshots at 390/768/1280/1440 in light and dark, plus empty, loading and error states.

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

## Review guidelines
- Verify auth route protection.
- Verify no secret keys are exposed client-side.
- Verify public signup is not promoted.
- Verify Supabase writes have loading/success/error states.
- Verify demo portal navigation does not feel frozen.
- Verify no fake client claims, fake testimonials, or fake metrics are added.
