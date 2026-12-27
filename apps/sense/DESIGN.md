# Sense design system

Direction contract for the Sense concept site. Product truth lives in `PRODUCT.md`.

## Direction contract

**THESIS:** A small physical object that can be taught. The page refuses the generic AI landing formula: no purple glow, no metric hero, no card grid of features.

**OWN-WORLD:** Warm ivory field, ceramic product surfaces, graphite type, one brass status accent. The hardware chapter drops to obsidian so the puck, status light, and close-up can sit in a darker field, then the page returns to ivory. Schibsted Grotesk for language, a measurement mono only for sample sensor traces. Controls are quiet rectangles. The puck is the identity.

**STORY:** A visitor sees the puck, reads “Give anything intelligence,” tries the labeled concept demo, and leaves knowing this is an experimental Mountline Labs concept.

**FIRST VIEWPORT:** Wordmark and sparse nav at the top. Headline and one short paragraph on the left. One founder puck render, cut out of its studio background, occupies the right field. The founder views on hand are both three-quarter renders, so the page does not offer a false top-down toggle. The port close-up is held for the hardware chapter. Primary action: Experience the concept.

**FORM:** Code-led. seed: none (pinned) by the brief’s visual direction and required sections.

**FINISH:** unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Color

Use scene: a person at a desk or on a phone, in daylight, looking at a physical object. Light ground.

| Token | Value | Role |
| --- | --- | --- |
| `--ivory` | `#f3efe6` | Page ground |
| `--ceramic` | `#fbfaf6` | Raised product surfaces |
| `--graphite` | `#1c1b18` | Primary type and primary action |
| `--graphite-2` | `#4a4740` | Secondary type |
| `--metal` | `#8a8478` | Rules, inactive metal |
| `--brass` | `#7a5a30` | Status light, focus, live demo state |
| `--brass-soft` | `#c4a574` | Labels on the obsidian chapter |
| `--obsidian` | `#12110f` | Hardware chapter ground |
| `--ivory-dim` | `#d9d3c7` | Secondary type on obsidian |
| `--danger` | `#8f2d2d` | Errors only |

One accent hue: brass. It marks status, focus, and the live teaching state. The hardware chapter is the only dark field.

## Type

- Display and UI: Schibsted Grotesk
- Sample sensor values and timestamps: Geist Mono
- Display tracking no tighter than `-0.035em`
- Body measure 65–72ch
- `text-wrap: balance` on headings, `text-wrap: pretty` on paragraphs

## Spacing and shape

- Space scale: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128
- Radius scale: 8 px controls, 16 px panels, 28 px product stage
- Concentric nesting: outer radius = inner radius + padding
- Touch targets at least 44 px

## Imagery

Founder puck renders, with the studio background removed, are the product identity. The washing-machine photograph stays as the attach example, and the same photograph can sit beside the privacy claim. Other object photographs and the exploded view remain labeled conceptual stand-ins. No competitor hardware.

Asset pipeline: drop replacement files into `public/assets/` using the same names, or point `lib/assets.ts` at new paths. Founder `.glb` files can replace `components/product-canvas.tsx`.

## Motion

- Press: `scale(0.97)` over 140 ms
- UI transitions: 180–240 ms, `cubic-bezier(0.23, 1, 0.32, 1)`
- Product rotation: slow, interruptible, paused under reduced motion
- Hero puck: a few degrees of pointer tilt on a mouse, reset on leave, off under reduced motion
- How-it-works photographs lift 4 px when their step is current
- Hardware chapter: on a wide screen, a sticky stage scales the puck slightly, shifts its perspective, and reveals one callout at a time. Motion uses transform and opacity only. The page does not hijack scroll
- Ivory to obsidian, and back, uses a scroll-linked full-viewport background crossfade. The field changes as one color, with no horizontal blend band. Type switches when the field is dark enough to keep contrast. Reduced motion cuts cleanly between the two fields. The header follows the same field. Reduced motion and narrow screens show the hardware chapter as a static stack
- Design close-up: the brass mark moves to the status light or the USB-C port
- Notifications enter from the top of the phone frame
- No custom cursors

## Interaction

- Primary action is always a real control
- The hero shows one founder three-quarter render. There is no Angle/Top toggle, because neither founder view is a true top-down
- How it works keeps a step index that follows the photograph in view
- The hardware close-up is a cutout. Its top edge fades, because the source frame crops the puck. The status light and USB-C can be focused from the render or the controls. On a mouse, the nearer detail follows the pointer
- Privacy pairs the claim with the washing-machine photograph. The developer note stays a short ceramic research band, with the angle render beside the copy
- Planned integrations can be selected. Each note stays labeled as planned
- Demo state is reflected in the URL
- Simulated data is labeled wherever it appears
- Waitlist reports the real storage result

## Status language

- Concept: proposed hardware and experience
- Simulated: demonstration data, not a sensor reading
- Planned: intended, not implemented
- Research: longer-term, not committed
