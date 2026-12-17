# Mountline design system

The approved [unified direction](docs/design/directions/unified.md) at `dbc8b7c` is the visual reference. The previous rules restricted hierarchy to monochrome rows and removed the editorial face. The new system gives the public site a recognizable local setting, makes a callback the first task on a phone and gives an operator room to compare records.

## 1. Shared identity

Use the existing ridge and lowercase SVG wordmark. Write Mountline in prose. Keep the violet, plum, rose and burgundy family in the app icon, active states, reception wave and atmospheric lighting. Use green only for confirmed activity. Use red for errors and destructive actions. Pair status color with text or a glyph.

| Surface | Visual reference | Layout and behavior |
| --- | --- | --- |
| Public | Daybreak | Always light, including browser chrome and safe areas. A warm canvas, ink typography and editorial photography. Lead with the local business need and show how the service works. |
| Sam | Frequency in daylight | The waveform is the product illustration. Show a labeled fictional conversation, move from caller to answer to note, and connect the note to the sample inbox. No autoplay or simulated audio controls. |
| Client | Daybreak overview and Frequency inbox | Support system, light and dark. On mobile prioritize the time and reason for the next callback. On desktop keep the list, current selection and transcript together. |
| Mountline ID | Unified gradient | Retain the atmospheric violet and rose background, single raised sign-in surface and gradient ridge tile through every real Clerk challenge. Keep owner invitations distinct. |
| Internal console | Frequency | Compact sidebar, searchable lists, explicit filters, nearby inspectors and clear current selection. Keep operational state and errors visible. Preserve team and admin roles. |

## 2. Type

Geist Sans (`--ml-sans`) carries interface text, headings and body. Newsreader italic (`--font-newsreader`) gives the homepage its second line and the owner greeting its personal emphasis. Use it once at a meaningful moment. Geist Mono is for identifiers and technical detail. Figtree remains in the vector wordmark.

| Role | Scale and rhythm |
| --- | --- |
| Homepage display | 6.8vw within 64–106px on wide screens, weight 545, .98 line height and −.055em tracking. At phone widths use the deliberate three-line composition. Optical serif size is 1.1–1.15em. |
| Product heading | 3.55–5.35rem on desktop, 1.03 line height. Recompose around the waveform on narrow screens. |
| Section heading | 2.45–4rem, weight near 535, tight tracking and balanced wrapping. |
| Application title | 2.2–3rem, weight near 520. Reduce to fit the task and device. |
| Body | 16–17px in the application, 17–21px marketing introductions, 1.45–1.55 line height. Aim for a readable 50–65 character measure. |
| Controls and metadata | 14–16px controls, 13px minimum for essential disclosures. Use tabular numerals for times, durations, counts and phone numbers. |

## 3. Composition and material

Use a maximum public rail of 1216px with a fluid 5vw gutter and a phone inset around 22px. Keep the homepage centered over the original Lake Grapevine photograph. On mobile reframe the trees and water, preserve the horizon and keep copy on the lighter sky. Maintain the attribution and license link. Use photography from known sources and document edits. Keep the sample bakery and Luke’s real portrait distinct.

Alternate product-led splits, warm bands, working demonstrations and editorial text. Align the edges of the controls, examples and sections. Use cards to group decisions and data that belong together. Light the focal example and keep surrounding surfaces quiet. A product example should change state when a visitor operates it.

The client shell switches from a sidebar to bottom navigation at 1000px. The desktop sidebar is roughly 218–265px. The mobile shell accounts for the safe area and keeps the last action above navigation. Use the existing approved composition breakpoints around 900px, 740px and 640px where content requires them. Reflow instead of scaling a desktop screenshot.

## 4. Color and depth

| Role | Light | Dark |
| --- | --- | --- |
| Public paper and ink | `#fffdfb` and `#211924` | Same as light |
| Public supporting text and wine | `#655c67` and `#782b51` | Same as light |
| Application canvas and ink | `#faf9f8` and `#251e29` | `#111014` and `#f9f6fc` |
| Raised surface | `#ffffff` | `#1b1a20` |
| Application secondary text | `#615b67` | `#bcb7c4` |
| Selected surface and text | `#f1eaf9` and `#574368` | `#342a43` and `#e5cafe` |

Use thin warm borders, a quiet inset highlight and short, soft shadows for physical hierarchy. Public actions have rounded ends, an ink-to-plum surface and directional icon movement. Product actions use 10–14px corners. Grouped cards use 16–24px. The account surface uses 25–30px. Keep controls visibly distinct from decoration.

## 5. Motion and accessibility

Use the approved easing curve `cubic-bezier(.22,.72,.27,1)`. Give controls about 180–250ms, sheet entrances about 240ms and wave reveals about 650ms. Keep animation subordinate to input. Reduced motion removes entrances, drift, press transforms and smooth scrolling. The waveform still renders its static paths.

- Support keyboard navigation, visible focus, logical headings, skip links, native dialog containment, Escape and focus return. Expose selected and expanded state.
- Aim for 44px touch targets, legible 16px mobile form inputs, zoom to 200% and no page overflow at 320px. Respect all four safe-area insets.
- Target WCAG AA contrast. Use 4.5 to 1 for regular text and 3 to 1 for large text and interactive boundaries. Verify with actual backgrounds.
- Announce progress, errors and completion. Keep edits on failure. Show a meaningful empty state, loading state, failed refresh and retry where applicable. Confirm irreversible actions. Don’t hide failed requests or show invented counts.

## 6. Voice and truthfulness

Public copy is Luke’s first-person voice. Keep his age and Keller location where they introduce him. Applications speak for Mountline using “we”. Use simple commercial language and specific verbs. Never imply an example is a customer, publish unapproved client outcomes or promise a response time.

Keep the fictional HVAC business, AI receptionist, recording notice and privacy path together before dialing. Sam can answer approved questions, take messages and transfer supported calls. The business handles bookings, quotes and payments. Do not claim texting. Explain early access and limits before requesting a trial. Show the distinction between a saved setting and verified vendor deployment.

## 7. Implementation and acceptance

Use the shared product and brand components and scoped styles extracted from the approved implementation. Retain existing tokens and primitives for the application surfaces still being migrated. Keep visual constants in the shared design layer. Pages compose components. The design check stays enabled. Do not hide new screens in the legacy exclusion list.

Preserve the [migration matrix](docs/platform/migration-matrix.md), role checks, session exchange, tenant-scoped reads and writes, attribution, inquiry lifecycle, provider contracts and production data boundaries. Development previews have no production access. Public examples have no business API or customer records.

Inspect full-page and viewport captures at 390, 768, 1280 and 1440 in both device appearances, plus edge widths, long content, errors and reduced motion. Check keyboard and touch flows, iOS Safari, physical home-screen install and relaunch before release. Keep implementation changes reviewable by phase.
