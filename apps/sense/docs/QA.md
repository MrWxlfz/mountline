# Sense QA and accessibility report

Preview: http://127.0.0.1:3010  
Date: 2026-12-26

## Checks run

- Typecheck: `pnpm typecheck` passed
- Lint: `pnpm lint` passed
- Production build: `pnpm build` passed
- Impeccable detect on the running preview: placeholder contrast fixed. The remaining cream-palette note is the brief’s required ivory ground.
- axe WCAG 2 A/AA: no violations after the planned-label and placeholder contrast fixes
- Browser inspection at 390, 768, 1440, and 1920, with no horizontal overflow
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
- Conceptual images and the procedural model are stand-ins for founder assets.
- Lighthouse / Core Web Vitals were not run in this environment.
- A real iPhone was not available; phone layout was checked at 390 px in Chrome.

## Screenshots

See `docs/screenshots/`.
