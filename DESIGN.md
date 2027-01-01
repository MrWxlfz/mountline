# Mountline design system

This document is the source of truth for the public marketing site and the applications. The previous Daybreak look (pastel washes, italic serif accents, pill buttons, repeated split heroes, decorative waves) read as a generic template. Public pages and the dashboards now share one restrained system.

## 1. Who the public site is for

A shop owner in Keller or nearby North Texas, often on a phone between jobs, in daylight, deciding whether Mountline is a real local studio and whether Sam is safe to try. The public site is a light canvas for that scene. Dark surfaces appear only where they explain the product: Sam’s call note and the sample inbox preview.

Polar (polar.sh) is a quality reference for restraint, two-tone headlines, sparse navigation and product-first visuals. It is not a layout, brand or palette to copy.

The client app, Mountline ID, admin demo portal and team receptionist keep their routes, appearance controls and role checks. Their visual system now matches the public site.

## 2. Shared identity

Use the ridge mark and lowercase SVG wordmark in `components/brand/wordmark.tsx`. Write Mountline in prose. Figtree is not a page webfont. The old triangle mark is retired.

Green (`--live` in the applications) means live or active only. Red means destructive or error only. Pair status color with text or a glyph.

The violet, plum, rose and burgundy family stays in the app icon. It does not appear as marketing decoration, dashboard chrome, or sign-in atmosphere.

## 3. Public type

Geist Sans (`--ml-sans`) carries every public role: navigation, headlines, body, controls and labels. Geist Mono is for phone numbers, times and other identifiers. Do not add a second display face, italic accent words, or tracked uppercase kickers above headings.

| Role | Size and rhythm |
| --- | --- |
| Page headline | 40px / 44px on phones, 56px / 60px from 768px. Weight 500. Tracking −0.03em. Two lines: the statement in ink, the supporting line in muted grey. |
| Section heading | 28px / 34px on phones, 36px / 42px from 768px. Weight 500. Tracking −0.025em. |
| Body | 17px / 26px. Measure about 62 characters. |
| Lead | 18px / 28px, muted. |
| Controls and metadata | 15–16px controls, 13px minimum for disclosures. Tabular numerals for times and phone numbers. |

Headlines use `text-wrap: balance`. Body uses `text-wrap: pretty`. Do not exceed 6rem display type. Do not track tighter than −0.04em.

## 4. Public color

Light canvas, near-black ink, one product-stage dark. No pastel washes, lavender gradients, glows or decorative blobs.

| Role | Value |
| --- | --- |
| Canvas | `#f3f3f1` |
| Raised surface | `#ffffff` |
| Ink | `#121211` |
| Muted text | `#5a5a56` |
| Hairline | `#d6d6d1` |
| Control border | `#8a8a84` |
| Product stage | `#161614` |
| Product stage text | `#f3f3f1` |
| Product stage muted | `#b4b4ae` |
| Focus | `#121211` |
| Danger | `#9d2424` |

Muted text on canvas and on the product stage meets WCAG AA. Focus is a 2px ink outline with 3px offset.

## 5. Public layout, buttons and links

Public rail: 1120px maximum, 20px gutter on phones, 32px from 768px, 40px from 1280px.

Buttons are rounded rectangles, 8px radius, 44px minimum height. Primary is ink fill with canvas text. Secondary is a hairline border. Text links are underlined on hover and focus, with a 44px hit area.

Cards are not the default grouping. Use spacing, a hairline, or a product frame. When a surface must be framed (a form, a call note, a bakery demo), use 8px radius, a 1px border and no drop shadow.

Navigation is sparse: Meet Sam, Websites, Work, About, Contact, Sign in. The current page is marked with `aria-current`.

Each public page has its own structure:

- Home leads with the offer and a labeled example of the note Sam sends.
- Meet Sam leads with the call walkthrough and early-access limits.
- Websites leads with the work a customer sees: the site and the Google listing.
- Work separates Mountline’s own tools from labeled concept sites.
- About is a portrait and a short first-person note.
- Contact puts the form and the two real contact paths together.
- FAQ layout follows the page: a short home list, a Sam list after the product, a websites list beside the scope, a stacked list on Google.

## 6. Motion

Public motion is limited to color, border and opacity, 160–220ms, `cubic-bezier(0.2, 0.8, 0.2, 1)`. No hover lift, press scale, wave drift or section fade. `prefers-reduced-motion: reduce` removes remaining transitions.

## 7. Applications

Dashboards and internal tools use the same canvas, ink, muted text, hairline, 8px radius and Geist Sans as the public site. Light is the default. Appearance controls still switch light, dark and system. Compact operator screens may use 14px body text. The client shell still switches from a sidebar to bottom navigation at 1000px.

Each screen has one main task. The first view shows that task, not a welcome hero, wave, italic name or metric grid. A shop owner opening the inbox should see who called, what Sam captured, and the next action. An operator opening the console should see the directory or queue they came to work.

Use spacing and hairlines before cards. Frame a form, a call note, a sign-in panel or a repeated list item only when the boundary helps the task. Buttons are rounded rectangles. Status uses text plus a glyph or the live/danger colors. Do not use pills, gradient fills, glass, glow, or decorative waves.

Sample, demo and fixture records stay labeled in text as example, fictional or demo data. Do not present example names as real clients, and do not invent metrics.

Mountline ID, owner passcode, invite landing and account gates use the same canvas and a single raised panel. Sign-in has no atmospheric gradient and no icon tile stacked above the heading.

Application tokens live in `styles/tokens.css`. Application surfaces read those tokens from `components/mountline/app-surface.css`. Pages do not invent colors, radii or type sizes.

## 8. Accessibility

- Keyboard navigation, visible focus, logical headings, skip links, native dialog containment, Escape and focus return.
- 44px touch targets, 16px form inputs on phones, zoom to 200%, no page overflow at 320px. Respect safe-area insets.
- WCAG AA: 4.5:1 for regular text, 3:1 for large text and interactive boundaries.
- Announce progress, errors and completion. Keep edits on failure. Label examples and demos in text, not only in color.

## 9. Voice and truthfulness

Public copy is Luke’s first-person voice. Keep his age and Keller location where they introduce him. Applications speak for Mountline using “we”.

Plain English, sentence case, verb-first labels. Never invent clients, results, testimonials, statistics, logos or claims. Do not use “never miss a call”, “24/7”, or AI hype. Do not show prices. Use “free” only as “Try Sam free during early access” or “free to try during early access”, tied to Sam, with Early access visible wherever Sam is offered.

Keep (817) 482-0677 and hello@mountline.dev. Do not offer texting, missed-call text-back, or Saturday bookings or meetings. Do not promise a response time.

The demo disclosure names a fictional HVAC business. Oak & Ember is a fictional bakery. Concept sites stay labeled as concepts. Sam can answer approved questions, take messages and transfer supported calls. The business handles bookings, quotes and payments.

## 10. Implementation

Public marketing pages compose `components/mountline/` and `content/site.ts`. Visual constants live in `styles/tokens.css`, `components/mountline/public.css` and `components/mountline/app-surface.css`. Pages do not invent colors, radii or type sizes.

Preserve inquiry capture, email acknowledgment, demo-line disclosure, sample-app links, auth route protection and production data boundaries. The production customer gate (`MOUNTLINE_CUSTOMERS`) stays unchanged. Public examples have no business API or customer records.

Inspect public pages and application screens at 375, 768, 1280 and 1440, plus empty, loading and error states. Application screens also need light and dark captures. Check keyboard, contrast, alt text and reduced motion.
