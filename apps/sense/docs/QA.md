# Sense QA and accessibility report

Preview: http://127.0.0.1:3010  
Date: 2026-12-26

## Checks run

- Typecheck: `pnpm typecheck` passed
- Lint: `pnpm lint` passed
- Production build: `pnpm build` passed
- Impeccable detect on the running preview: placeholder contrast fixed. The remaining cream-palette note is the brief’s required ivory ground.
- axe WCAG 2 A/AA: no violations after the planned-label and placeholder contrast fixes
- Browser inspection at 390, 768, 1280, 1440, and 1920, with no horizontal overflow
- Founder puck renders sit on the ivory ground with the studio background removed
- The washing-machine photograph stays in Attach, the concept demo, and Privacy, with the puck on top in frame
- The hero shows one three-quarter founder render. Neither founder view is a true top-down, so there is no Angle/Top toggle
- The port close-up fades at the top. Row 0 of `sense-puck-port.png` has 0 opaque pixels
- Ivory-to-obsidian uses a scroll-linked full-viewport background crossfade, with a clean cut under reduced motion. On a wide screen the puck stage stays sticky and reveals one callout at a time. Reduced motion and 390 px use a static stack. On 390 px, section labels clear the sticky header.
- Status light and USB-C can be inspected on the close-up
- Demo flow: choose object, teach, demonstrate, learn, detect, notify, move to another object
- Waitlist: invalid email, successful local save, duplicate handling on the local file store
- Keyboard: skip link receives the first Tab focus
- Reduced motion: CSS animations collapse; the 3D model stops auto-rotation
- Planned-integration label and input placeholders meet WCAG AA on the ivory ground
- On a 390 px phone, the header keeps the Mountline signature and all three section links

## Accessibility

- Semantic landmarks, skip link, labeled controls, and heading order
- Demo labeled “Interactive concept demo”
- Simulated traces labeled as sample data
- Status is not color-only
- Form errors are announced beside the field
- Touch targets are at least 44 px
- Mobile inputs use 16 px text

## Known limits

- No authorized durable waitlist backend. Local preview storage works only with `SENSE_WAITLIST_STORE=file`.
- No private hosted preview was deployed. Production deployment was not authorized.
- Object photographs and the exploded view remain conceptual stand-ins. The procedural model is still a stand-in for a founder `.glb`.
- Lighthouse / Core Web Vitals were not run in this environment.
- A real iPhone was not available; phone layout was checked at 390 px in Chrome.

## Screenshots

See `docs/screenshots/`.
