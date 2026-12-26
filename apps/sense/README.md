# sense

Concept website for Sense, an experimental physical AI product initiative by Mountline Labs.

This app is isolated in `apps/sense`. It does not change the Mountline production website.

## Setup

```sh
cd apps/sense
pnpm install
cp .env.example .env.local
pnpm dev
```

Open http://localhost:3010.

## Scripts

```sh
pnpm typecheck
pnpm lint
pnpm build
```

## Waitlist

No authorized durable backend is available. Mountline production and staging databases are not used.

For local preview only, set `SENSE_WAITLIST_STORE=file`. Submissions then write to `apps/sense/.data/waitlist.json`. Without that setting, the form stays closed and the API returns 503 instead of pretending a save succeeded.

## Assets

Conceptual photographs live in `public/assets/`. Replace those files in place, or update `lib/assets.ts`. The interactive model in `components/product-canvas.tsx` is a temporary procedural stand-in for a founder `.glb`.

## Status

See `docs/STATUS.md` for simulated, implemented, and planned functionality.
