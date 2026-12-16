# DESIGN.md: the Mountline design system

This file is the single source of truth for how Mountline looks, moves and speaks: the public site, the client app (`/o`), Mountline ID (`/id`), the admin console (`/demo`) and the team portal. If code and this file disagree, this file wins. Change this file first, in its own commit, then the code.

Tokens live in `styles/tokens.css`. Primitives live in `components/system/`. Pages compose primitives. **Pages do not define colors, font sizes, radii, shadows, durations or breakpoints.** A lint check (`scripts/check-design-tokens.mjs`, run as `npm run check:design`, inside `npm run lint`, and inside `build`) fails when a Phase 1 file contains a hex or rgb color, a raw `px` font-size, a `border-radius` literal, a `box-shadow` literal, an arbitrary Tailwind value (`text-[13px]`, `bg-[#…]`, `p-[7px]`, `rounded-[…]`, and the same form for margin, gap, width, height, leading, tracking, border, and shadow), or an inline `style` that sets a design value (color, size, spacing, radius, shadow, or font). It also fails on `style={identifier}`, on a spread or other computed `style={…}` whose properties cannot be checked, and on off-scale Tailwind utilities in Phase 1 files (`text-xs`, `text-sm`, `rounded-full`, `shadow-*`, and half-step spacing such as `p-1.5`). The only allowlist is `scripts/design-token-allowlist.json`: token source files, and inline styles whose properties are `transform`, `opacity`, or custom properties (`--*`). Viewport `themeColor` and web-manifest `theme_color` / `background_color` are the one exception: the platform requires a hex, and those lines are not UI paint. Legacy files not yet on the system are listed in that file under `exclude` and are not a pass. Widen the scope each phase; do not add a file to `exclude` to make a new screen pass.

---

## 1. Principles

1. **Say it with type and space first.** Hierarchy comes from size, weight and whitespace. Add a divider before a container, and a container only when it groups things that act together.
2. **One primary action per view.** Every page and screen has exactly one filled button. Everything else is secondary, ghost or a link.
3. **Show the real thing, labeled.** Demonstrations use real product UI and real Sam behavior, labeled "Example" once, never presented as customer activity. No invented customers, numbers or outcomes.
4. **Monochrome interface, one brand moment.** The UI is black and white. The violet and burgundy liquid is Mountline's signature, and it appears only on marketing heroes, the closing band of the home page, and onboarding/sign-in. It never appears inside working interfaces.
5. **Color means state.** Green means live. Red means danger or error. Nothing else is colored.
6. **Native, not novel.** The client app behaves like a good iOS app: large titles, grouped lists, a bottom tab bar, push navigation, sheets for confirmation. The admin behaves like a good desktop console: a sidebar, tables and dense, calm detail panes.
7. **Plain, confident English.** Short sentences, concrete nouns, direct action labels. Say what Sam does today.
8. **Every element earns its place.** If removing something loses nothing, remove it.

**Borrowed principles (not looks)**
- From Geist: role-named type tokens, with size, line-height, tracking and weight set together. A small, high-contrast neutral scale.
- From Polar: a monochrome system with a single reserved accent. Show the product itself, in the customer's words.
- From Apple HIG: 44pt targets, Dynamic-Type-sized body text (17 on phones), clear navigation hierarchy, and destructive actions behind confirmation.
- From Linear: density with calm. Thin dividers, muted chrome, content-first tables, keyboard-first admin.

---

## 2. Typography

**Faces**
- **Geist Sans** for everything (`--font-sans`, loaded once in `app/layout.tsx` with `next/font`).
- **Geist Mono** (`--font-mono`) only for technical metadata: IDs, tokens, URLs shown as data, code, and timestamps and durations in **admin tables**. The client app and marketing pages use no mono.
- **Figtree** survives only inside the logo lockup. Export the wordmark as SVG in `components/brand/wordmark.tsx` and stop loading Figtree as a webfont.
- **Fraunces**, italic accent words, and uppercase tracked eyebrows are **removed**.

**Numerals:** `font-variant-numeric: tabular-nums` on times, durations, phone numbers, counts and table columns.

**Scale.** Each role is one CSS class (`.t-<role>`) plus matching custom properties (`--t-<role>-size`, `-line`, `-track`, `-weight`). Sizes step at `md` (768px) only. Weights: 400, 500, 600. Nothing else.

| Role | Class | <768 size/line (px) | ≥768 size/line (px) | Tracking | Weight | Use |
|---|---|---|---|---|---|---|
| Display | `t-display` | 44/46 | 72/72 | -0.045em | 600 | Home hero H1 only ("Get found. Get chosen.") |
| Title 1 | `t-title-1` | 34/40 | 48/52 | -0.035em | 600 | Page H1 on marketing. Large title in the client app (34 = the iOS large title) |
| Title 2 | `t-title-2` | 28/34 | 32/38 | -0.03em | 600 | Section H2 |
| Title 3 | `t-title-3` | 20/26 | 22/28 | -0.02em | 600 | Sub-section H3, sheet titles, admin page titles |
| Headline | `t-headline` | 17/24 | 16/24 | -0.011em | 500 | List-row primary text, card titles, form group titles |
| Lead | `t-lead` | 18/28 | 20/30 | -0.014em | 400 | One intro paragraph under an H1 or H2 |
| Body | `t-body` | 17/26 | 16/26 | -0.011em | 400 | Paragraphs. Client app rows use 17 on phones |
| Callout | `t-callout` | 15/22 | 14/20 | -0.006em | 400 | Secondary line in rows, helper text, table cells |
| Label | `t-label` | 15/20 | 14/20 | -0.006em | 500 | Buttons, nav items, form labels, segmented controls |
| Footnote | `t-footnote` | 13/18 | 13/18 | 0 | 400 | Disclosures, list timestamps, legal. **Smallest size for meaningful text** |
| Tab | `t-tab` | 11/13 | n/a | 0.005em | 500 | Bottom tab bar labels only (under a 24px icon, item ≥44px) |
| Mono | `t-mono` | 13/18 | 13/18 | 0 | 400 | Technical metadata (admin) |
| Mono small | `t-mono-sm` | 12/16 | 12/16 | 0.02em | 400 | Admin table headers and timestamps only |

**Density modifier.** The admin console sets `data-density="compact"` on its root. Body, callout and label then render at 14/20, headline at 14/20/500, and title-3 at 18/24. Nothing else changes.

**Rules**
- **Exactly one display or title-1 per page.** Section titles are title-2.
- Measure: `max-width: 62ch` for body and lead.
- Secondary text uses `--fg-2`. `--fg-3` is for timestamps and metadata only, never for sentences a user must read to act.
- No all-caps text except `t-mono-sm` table headers in admin. No letter-spaced eyebrows. If a section needs a label, it gets a title-3.
- No italic in headings. Inline `<strong>` (600) is allowed in body.

---

## 3. Space, layout and rhythm

**Spacing scale.** The base is 4px. Use only these values (`--space-<n>`):

| Token | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 8 | 10 | 12 | 16 | 20 | 24 | 32 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| px | 0 | 4 | 8 | 12 | 16 | 20 | 24 | 32 | 40 | 48 | 64 | 80 | 96 | 128 |

**Vertical rhythm (marketing)**
- Between sections: `--space-16` (64) at ≥768, `--space-12` (48) below.
- Section title to content: `--space-8` (32) at ≥768, `--space-6` (24) below.
- Paragraph to paragraph: `--space-4` (16). Title to lead: `--space-4`. Lead to actions: `--space-8`.
- Sections are separated by space, or by a full-width 1px `--border` hairline. Never by alternating tinted bands.

**Vertical rhythm (client app)**
- Large title block: 12px below the nav bar, 4px between title and subtitle, 24px to the first group.
- Groups: 32px between grouped lists. The group header (`t-footnote`, `--fg-2`, sentence case) sits 8px above its list, inset 16px.

**Containers** (`--container-*`)
- `--container-page: 1200px` for marketing content width.
- `--container-text: 680px` for long-form text (privacy, FAQ).
- `--container-app: 720px` for the client app content column at ≥1024.
- `--gutter`: 20px (<768), 32px (768–1279), 40px (≥1280).

**Grid.** Marketing uses 12 columns at ≥1024 (24px gap), 6 at 768–1023 and 4 below. The splits:
- Hero: text 6 columns plus demonstration 6 columns at ≥1024, stacked below.
- "Definition layout": section title 4 columns plus content 8 columns at ≥1024, for service lists, the trial steps and FAQs.
- Admin: 240px sidebar plus a fluid main area. Detail pages add a 360px inspector column at ≥1280.

**Breakpoints.** Four only, mobile-first `min-width`: `sm 640px` · `md 768px` · `lg 1024px` · `xl 1280px`. CSS custom properties can't drive media queries, so they're mirrored as `@custom-media` in `styles/tokens.css` (PostCSS) and as `lib/system/breakpoints.ts` for JS. QA widths: 390, 768, 1280 and 1440.

---

## 4. Color

All UI color comes from semantic tokens. Light is the default, and dark applies under `@media (prefers-color-scheme: dark)`. The theme follows the device. A `[data-theme]` override exists for screenshots and tests only.

### 4.1 Neutrals and semantics

| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg` | `#FFFFFF` | `#000000` | Page background |
| `--bg-subtle` | `#FAFAFA` | `#0A0A0A` | Admin canvas, marketing footer |
| `--surface` | `#FFFFFF` | `#0A0A0A` | Cards, table body, inputs |
| `--surface-grouped` | `#F4F4F5` | `#161616` | Grouped list rows (client app), demonstration frames |
| `--surface-raised` | `#FFFFFF` | `#1C1C1C` | Menus, sheets, popovers, toasts |
| `--fg` | `#0A0A0A` | `#EDEDED` | Primary text and icons (≥14.5:1 everywhere) |
| `--fg-2` | `#4D4D4D` | `#B4B4B4` | Secondary text (≥7.69:1 light, ≥8.22:1 dark, on every surface) |
| `--fg-3` | `#6B6B6B` | `#8F8F8F` | Metadata and timestamps only (≥4.85:1 light, ≥5.27:1 dark) |
| `--border` | `#E5E5E5` | `#262626` | Dividers and hairlines (decorative only) |
| `--border-strong` | `#D4D4D4` | `#333333` | Table header rule, the outline of a justified card |
| `--border-control` | `#8A8A8A` | `#6E6E6E` | Boundaries of inputs, selects, checkboxes and the switch-off state (≥3.14:1 light, ≥3.34:1 dark, WCAG 1.4.11) |
| `--fill-press` | `rgba(0,0,0,.05)` | `rgba(255,255,255,.07)` | Pressed and hovered rows |
| `--fill-selected` | `rgba(0,0,0,.06)` | `rgba(255,255,255,.09)` | Selected sidebar item or segment |
| `--action` | `#0A0A0A` | `#EDEDED` | Primary button background |
| `--action-fg` | `#FFFFFF` | `#0A0A0A` | Primary button text |
| `--focus` | `#0A0A0A` | `#EDEDED` | Focus ring |
| `--live` | `#1A9A4E` | `#27C265` | **Only** "Sam is answering", "On a call" and the live call row. Dot or icon only, always with a text label. The light value is Sam green darkened to reach 3.64:1 on white |
| `--danger` | `#C42323` | `#FF6B6B` | Destructive buttons, error text, failed states (≥5.29:1 / ≥6.14:1) |
| `--danger-fill` | `rgba(196,35,35,.08)` | `rgba(255,107,107,.12)` | Error banner background |
| `--selection` | `rgba(108,58,176,.18)` | `rgba(169,139,224,.30)` | `::selection`, the one place violet touches UI |

**There's no warning yellow, info blue or success green.** "Needs a call back" uses weight (600) and a count, not color. Success is a text change ("Saved") plus a check glyph in `--fg`. A paused receptionist is a hollow `--fg-3` dot plus the word "Paused".

### 4.2 Brand

| Token | Value | Source |
|---|---|---|
| `--brand-violet` | `#6C3AB0` | Aurora layer A, `rgba(108,58,176)` |
| `--brand-burgundy` | `#B03048` | Aurora layer B, `rgba(176,48,72)` |
| `--brand-plum` | `#240E40` | Aurora deep tone |
| `--brand-ink` | `#120814` | Invite and OG theme color |
| `--brand-lavender` | `#CEB8EC` | Light-mode aurora A |
| `--brand-blush` | `#F6C4CE` | Light-mode aurora B |

### 4.3 The gradient (liquid)

`<Liquid />` (`components/system/liquid.tsx`) is the only way to render it. It's the existing aurora, unchanged in look: three blurred radial layers drifting on 28–40s loops, violet/burgundy/plum in dark and lavender/blush/white in light.

**Allowed in exactly these places**
- Marketing page heroes (`/`, `/receptionist`, `/websites`, `/contact`, `/luke`): one `<Liquid variant="hero" />`, masked to fade out by the bottom of the hero.
- The home page closing band (`<Liquid variant="band" />`): the second and last moment on that page.
- Onboarding and identity: owner passcode, invite landing, first-run onboarding, `/id` sign-in, `/demo/sign-in` (`variant="full"`).
- Open Graph images.

**Never**: inside the signed-in client app, the admin console, cards, buttons, text fills, borders, 404 and error pages, privacy, or forms. Never two in one viewport.

Text on the gradient uses `--fg` and `--fg-2` only, which measure ≥5.95:1 on the lightest light stop and ≥7.62:1 on the darkest dark stop.

---

## 5. Borders, radii and elevation

**Radii** (`--radius-*`). Five values:
- `--radius-xs: 6px` for chips, kbd, small admin buttons and row selection.
- `--radius-sm: 10px` for buttons, inputs, selects, segmented controls and menu items.
- `--radius-md: 14px` for grouped lists, cards, demonstration frames and popovers.
- `--radius-lg: 20px` for the top corners of mobile sheets, and dialogs.
- `--radius-full` for avatars, status dots and the switch track. **Not for buttons.** Pills are retired.

**Borders:** 1px. Separators inside grouped lists are inset 16px from the leading edge (iOS). Tables use horizontal rules only, with no vertical rules and no zebra stripes.

**Elevation.** The UI is flat. Shadows exist only on floating layers:
- `--shadow-popover`: `0 8px 24px -8px rgba(0,0,0,.18), 0 0 0 1px var(--border)` (dark: `rgba(0,0,0,.6)`).
- `--shadow-sheet`: `0 -12px 40px -12px rgba(0,0,0,.25)` (dark: `.7`).
- No card shadows, glows, gradient borders or blur, except the `<Liquid/>` layers and sticky bars (`backdrop-filter: blur(16px) saturate(1.4)` over `--bg` at 80%).

---

## 6. Components

Primitives live in `components/system/`. Each is a typed React component that reads tokens only. The props shown are the full API. Anything more needs a DESIGN.md change.

### 6.1 Sizing

| Element | Height | Horizontal padding | Type |
|---|---|---|---|
| Button `lg` (marketing hero, client primary) | 48px | 20px | `t-label` at 16px |
| Button `md` (default) | 40px, with a 44px hit area on touch (`::after` inset -2px) | 16px | `t-label` |
| Button `sm` (admin toolbars only) | 32px | 12px | `t-label` compact |
| Input, select, textarea | 48px <768, 40px ≥768, 36px compact | 14px | 16px minimum on mobile (prevents iOS zoom) |
| List row (client) | min 56px one line, 72px two lines | 16px | headline plus callout |
| Table row (admin) | 44px | 12px cell padding | compact callout |
| Site nav | 56px <768, 64px ≥768 | gutter | `t-label` |
| Client nav bar | 44px plus safe area. The large title collapses into it on scroll | 16px | `t-headline` |
| Tab bar (client <1024) | 49px plus `env(safe-area-inset-bottom)` | n/a | 24px icon plus `t-tab`, 4 items, each ≥44×44 |
| Sidebar (client ≥1024, admin) | 240px wide, 36px items | 12px | `t-label` |
| Switch | 51×31 track, 44px hit area | n/a | n/a |
| Status dot | 8px | n/a | always followed by a label |

### 6.2 Interaction states (every interactive primitive)

| State | Treatment |
|---|---|
| Hover (`@media (hover:hover)` only) | Primary: `color-mix(in srgb, var(--action) 88%, var(--bg))`. Secondary and ghost: `--fill-press`. Links: underline |
| Active / pressed | Buttons `transform: scale(.98)`. Rows `--fill-press`. Both at `--dur-press` |
| Focus-visible | `outline: 2px solid var(--focus); outline-offset: 2px` on every focusable element. On `<Liquid/>` the ring uses `--fg`. **Never remove an outline without this replacement** |
| Disabled | 40% opacity, `cursor: not-allowed`, no hover. A disabled primary must have a visible reason nearby ("Make a change to save") or not be disabled at all. Prefer validating on submit |
| Loading | The label stays with locked width, a 14px spinner leads, `aria-busy`, disabled. The label may become "Saving…" |
| Selected | `--fill-selected` plus `--fg` (sidebar, segments). Tab bar: filled icon and `--fg` label. Unselected tab: `--fg-3` |
| Error (fields) | Border `--danger`, message below in `t-footnote` `--danger`, `aria-invalid`, `aria-describedby` |

**Button variants.** `primary` (filled `--action`, one per view), `secondary` (`--surface` with a 1px `--border-strong` border, `--fg` text), `ghost` (text only plus press fill), and `danger` (`--danger` text on `--surface` with a danger border. Filled red only inside a ConfirmDialog).

### 6.3 Primitive list and APIs

```ts
// Layout
<Page density?: "comfortable" | "compact">        // theme root, skip-link target
<Container size?: "page" | "text" | "app">
<Section id? title?: string lead?: ReactNode actions?: ReactNode layout?: "stacked" | "definition" divider?: boolean>
<PageHeader title: string subtitle?: ReactNode back?: { href: string; label: string } actions?: ReactNode large?: boolean>
<Stack gap?: SpaceToken direction?: "row" | "column" align? justify? wrap?: boolean>

// Type
<Text as? role: TypeRole tone?: "default" | "secondary" | "tertiary" | "danger">

// Actions
<Button variant?: "primary" | "secondary" | "ghost" | "danger" size?: "sm" | "md" | "lg" loading?: boolean icon?: IconName href?: string ...native>
<IconButton label: string icon: IconName size?: "sm" | "md">    // label → aria-label + desktop tooltip
<TextLink href tone?: "default" | "secondary" external?: boolean>

// Forms
<Field label: string hint?: string error?: string optional?: boolean>{control}</Field>
<Input /> <Textarea autoGrow?: boolean /> <Select options /> <Checkbox label /> <Switch label: string checked onCheckedChange />
<SegmentedControl value onChange options: { value: string; label: string }[] />   // 2–4 options
<ChoiceList type: "single" | "multi" value onChange options: { value; label; description? }[] />

// Lists and data
<List inset?: boolean header?: string footer?: ReactNode>
<ListRow title subtitle? meta? leading? trailing?: "chevron" | ReactNode href? onClick? emphasis?: boolean destructive?: boolean>
<DescriptionList items: { term: string; detail: ReactNode }[] layout?: "stacked" | "columns">
<Table columns: { key; header; align?; width?; mono?: boolean }[] rows onRowClick? empty: ReactNode loading?: boolean>
<StatusDot state: "live" | "paused" | "off" | "error" label: string />

// Navigation
<SiteNav />  <SiteFooter />
<TabBar items: { href; label; icon: IconName; badge?: number }[] />
<Sidebar sections: { label?: string; items: { href; label; icon?; badge? }[] }[] header?: ReactNode footer?: ReactNode />
<Tabs items: { href: string; label: string }[] />          // admin in-page tabs, URL-driven

// Overlays
<Sheet open onOpenChange title description? footer?: ReactNode>   // bottom sheet <768, centered dialog ≥768
<ConfirmDialog title body confirmLabel tone?: "default" | "danger" requireText?: string onConfirm>
<Menu trigger items: ({ label; onSelect; icon?; destructive?; disabled? } | "separator")[] />
<Toast />   // useToast(); role="status"; 4s; one at a time

// Feedback
<EmptyState title body? action? />  <ErrorState title? body? retry? />  <Skeleton shape: "row" | "text" | "block" count? />
<Spinner size?: 14 | 20 />  <Banner tone: "neutral" | "danger" title body? action? />

// Brand
<Mark size? />  <Wordmark size? />  <Liquid variant: "hero" | "band" | "full" />
<Demonstration label?: string = "Example">{children}</Demonstration>   // frame + one caption
<CallSummary caller reason details: { term; detail }[] time />           // the object Sam produces
```

Build primitives on Radix where behavior is hard (Dialog, DropdownMenu, Switch, Tabs, already installed). Restyle them fully. Don't ship shadcn's default look.

**Icons:** `lucide-react` only (installed), stroke 1.75, at 16, 20 or 24px, `currentColor`. Only where they carry meaning: tab bar, sidebar, chevrons, status, and actions like call, copy, menu and back. No feature icons, icon tiles or colored icons.

**Cards** are allowed only for: a demonstration frame, a grouped list, a CallSummary, and admin inspector panels. Never cards in cards.

**Retired:** pill badges, eyebrows, stat grids and charts in the client app, coordinate strings, ZIP lists, the rebrand notice, the announcement bar, Oak & Ember mockups, the italic accent word, scroll reveals, and any unused `components/ui/*` files.

---

## 7. Motion

| Token | Value | Use |
|---|---|---|
| `--dur-press` | 120ms | Press scale, hover fills |
| `--dur-fast` | 160ms | Exits, menu close |
| `--dur-base` | 220ms | Menus, popovers, toasts, segment indicator, push views |
| `--dur-slow` | 320ms | Sheets, hero entrance |
| `--ease-out` | `cubic-bezier(0.2, 0.8, 0.2, 1)` | Enter (the existing `--ml-ease`) |
| `--ease-in` | `cubic-bezier(0.4, 0, 1, 1)` | Exit |
| `--ease-inout` | `cubic-bezier(0.65, 0, 0.35, 1)` | Position changes |

- Animate `transform` and `opacity` only.
- **One entrance per page:** hero text and demonstration rise 8px and fade in over `--dur-slow`, staggered by 60ms. **No scroll-triggered reveals.** Content must be visible without JS and in full-page screenshots.
- Client app: push views slide 24px and fade (`--dur-base`), sheets rise (`--dur-slow`), and tab switches are instant.
- `<Liquid/>` drift: 28/32/40s alternate loops, paused when off-screen.
- `prefers-reduced-motion: reduce`: drift freezes on a static frame, entrances become a 120ms fade, and press scale is off.

---

## 8. Accessibility (release-blocking)

- **Contrast:** text ≥4.5:1 (tokens: `--fg-2` ≥7.69:1, `--fg-3` ≥4.85:1). Large text ≥3:1. Control boundaries, focus rings and state indicators ≥3:1.
- **Targets:** ≥44×44px on touch for everything, including footer links (44px rows on mobile) and inline row actions.
- **Focus:** visible everywhere (6.2), logical order. Sheets and dialogs trap and restore focus, and `Esc` closes them.
- **Keyboard:** everything works without a pointer. Admin shortcuts: `/` search, `g b` Businesses, `g c` Calls, `?` help. They're inactive while a field has focus.
- **Semantics:** one `<h1>`, sequential headings, labeled `<nav>`s, `<main id="main">` plus a skip link, real lists and tables with `<th scope>`.
- **Live regions:** call status updates politely. Toasts use `role="status"`. Submit errors use `role="alert"`.
- **Forms:** visible labels, `autocomplete`, correct input types, 16px minimum on mobile.
- **Color is never the only signal.**
- **Zoom:** works at 200% and at 320px wide with no horizontal scroll.

---

## 9. States

Every data view defines all four. QA screenshots include each one.

| State | Pattern | Example |
|---|---|---|
| Loading | Skeletons shaped like the final layout, shown after 150ms. No full-page spinners | n/a |
| Empty | `<EmptyState>`: title (what will appear) plus one sentence (when or how) plus an optional action | **No calls yet.** "When someone calls your line, you'll see who it was and what they needed." |
| Error | `<ErrorState>` or `<Banner tone="danger">`: what failed plus Try again. User input is kept | **Couldn't load calls.** "Check your connection and try again." [Try again] |
| Stale | Footnote with the last good update | "Updated 2 minutes ago" |

**Saving:** the button shows loading, then "Saved" with a check for 2s, then rests. Errors appear inline and keep the edits. Leaving a dirty form asks "Discard changes?" (Discard / Keep editing).

---

## 10. Copywriting

**Voice:** plain, confident, specific, and warm without exclamation marks. An established local company talking to a smart business owner.
**Person:** marketing pages are first person as Luke ("I build…"). The client app and admin use "we" for Mountline and "you" for the owner. Sam is "Sam" and, if a pronoun is unavoidable, "it".
**Case:** sentence case everywhere. No title case, no ALL CAPS.
**Labels:** verb first, 1–3 words: "Call the demo line", "Request a trial", "Save", "Mark done", "Call back", "Pause Sam".
**Numbers:** digits ("7 days", "60 minutes"). Phone numbers as `(817) 482-0677`. Times as "Today, 9:12 AM", "Yesterday, 6:48 PM", "Dec 13".

**Honesty rules (hard)**
- Sam answers calls in your business's name, answers common questions you've saved, takes messages and transfers calls. Sam doesn't book appointments, quote prices, take payments or text. Say both sides wherever capability comes up.
- Wherever the demo number appears, one adjacent line: "You'll talk to Sam, an AI receptionist, at a fictional HVAC business. Calls are recorded."
- "Free" appears only as "Try Sam free during early access." (Sam only).
- "Early access" appears once per page, as plain text beside Sam's name.
- No testimonials, statistics, guarantees, "24/7", "never miss a call", or invented outcomes.
- Example content is labeled once, at its frame: "Example".

**Do and don't (real Mountline lines)**

| Don't (current) | Do |
|---|---|
| "Websites that feel like you. Google listings people actually find. And Sam, who picks up when you can't. All built right here in Keller." | "I build websites, set up Google Business Profiles, and run Sam, an AI receptionist, for local businesses in Keller and North Texas." |
| "Missed calls are missed jobs." | "When you can't get to the phone, Sam answers in your business's name and sends you what the caller needed." |
| "You're *great* at what you do." | Delete the section |
| "Practical tech, built right here in Keller" | "Based in Keller. Working with businesses from Roanoke to Grapevine." |
| "Here's the idea" / "Trying Sam, step by step" | "Example call" / "How a trial works" |
| "Changes here are what the next call to the demo line hears." | "Changes apply to the next call." |
| "This line" (calls screen title) | "Calls" |
| "Sam doesn't text. Callbacks from this line are here." | "People who asked you to call them back." |
| "Missed calls saved 0" | Delete. Show the callers who need a call back |
| "On a real trial, you just turn off call forwarding." | Delete from the app. It belongs in trial onboarding |
| "Callers will hear the Mountline demo line." | "While Sam is paused, Sam won't answer your calls." |
| "Why isn't there a text? Texting waits on carrier registration." | "Can Sam text callers? Not yet. Sam takes a message and you call them back." |
| "Nope! I'll ask you a few questions…" | "No. I'll ask you a few questions and write a first draft in your voice." |
| "…Nothing starts automatically. Privacy note: /privacy." | "I'll only use this to reply to you. Privacy" (linked) |
| "Say hello." | "Tell me about your business." |
| "Scanned my card? Nice to meet you." | Delete. The card is the introduction |
| "Hey, I'm Luke!" | "I'm Luke." |

**Errors** say what happened and what to do: "That code didn't work. Check the 6 digits and try again." "Couldn't save. Your changes are still here."

---

## 11. File map

```
styles/tokens.css                all custom properties (sections 2–7), light + dark
styles/base.css                  reset, body type, focus ring, selection, reduced motion
styles/liquid.css                aurora layers only (the one allowlisted gradient)
components/system/*              primitives (6.3)
components/brand/wordmark.tsx    Mark + Wordmark as SVG
components/system/liquid.tsx     the only gradient
lib/system/breakpoints.ts        JS mirror of breakpoints
scripts/check-design-tokens.mjs  build-time guard
scripts/design-token-allowlist.json  token sources, inline-style exceptions, legacy excludes

Breakpoints are written as `min-width` media queries. Tailwind's PostCSS pipeline does not expand `@custom-media`, so the names in §3 are the comments in `styles/tokens.css` and the constants in `lib/system/breakpoints.ts`.
```

---

## 12. AGENTS.md snippet

Replace the "Brand and copy" and "Current priorities" sections of `AGENTS.md` with:

```md
## Design system (read first)
- `DESIGN.md` at the repo root is the single source of truth for type, spacing, color, radii, motion, components, accessibility and copy. Read it before any UI or copy change.
- Use tokens from `styles/tokens.css` and primitives from `components/system/`. Don't add colors, font sizes, radii, shadows, durations or breakpoints in page code. `npm run check:design` fails the build on those, on arbitrary Tailwind values (`text-[13px]`, `bg-[#…]`, `p-[7px]`, `rounded-[…]`), on `style={identifier}` and spread or computed inline styles, on off-scale utilities (`text-xs`, `rounded-full`, `shadow-*`, `p-1.5`), and on inline styles that set design values. The allowlist is only `scripts/design-token-allowlist.json` (token sources, plus `transform`, `opacity`, and CSS variables).
- The violet/burgundy gradient (`<Liquid />`) appears only where DESIGN.md §4.3 allows: marketing heroes, the home closing band, onboarding/sign-in, OG images.
- Green (`--live`) means live/active only. Red (`--danger`) means destructive or error only.
- Copy follows DESIGN.md §10: plain English, sentence case, verb-first labels, Sam's real capabilities only, the approved "Try Sam free during early access." wording, no testimonials, stats or guarantees.
- Change the system by editing DESIGN.md first, in its own commit, with the reason.
- UI changes ship with screenshots at 390/768/1280/1440 in light and dark, plus empty, loading and error states.
```
