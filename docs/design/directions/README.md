# Mountline design review

**Current preview** · [Review the unified direction](./unified.md) or [open the local homepage](http://localhost:3467/directions/unified). The two original explorations below remain available for comparison.

## Original explorations

Two development-only studies, based on production commit `83f9bc7`. Neither changes the current homepage, owner app, administration, sign-in or integrations.

**My pick is Daybreak.** A new visitor can tell that Mountline builds websites and answers phones. The illustrated shops give the business a sense of place. On a phone, the owner can finish a callback from the first screen. Frequency is the stronger pitch if Sam should lead the business. Its inbox also makes it easier to read several calls in succession on a desktop.

| Direction | Homepage | Client overview |
| --- | --- | --- |
| A · Daybreak | [Explore the storefronts](http://localhost:3467/directions/daybreak) | [Review the callback queue](http://localhost:3467/directions/daybreak/overview) |
| B · Frequency | [Step through a repair call](http://localhost:3467/directions/frequency) | [Open the call inbox](http://localhost:3467/directions/frequency/overview) |

Run `npm run dev -- --hostname localhost --port 3467` for these links. The pages use the normal local middleware and need no fixture flag. Other hostnames may trigger a proxy rewrite in local development. The four study URLs return 404 in a production build.

## What changed and why

The original homepage opens with a finished call report. Visitors see a table before they see what the caller asked. Websites, Google and the process then get similar rows and dividers. On desktop, the original app confines status and example calls to one narrow column. On a phone, repeated gray groups and similarly weighted labels give little guidance about which caller needs attention first.

Daybreak gives each storefront a purpose. A transcript turns into a callback note, and a bakery switches between a website and a Google profile. The app splits pending work from recent calls, then stacks them in that order on a phone. The tradeoff is that the full Sam conversation comes after the opening illustration.

Frequency puts a fictional call at the top. The two ridges in the waveform refer to the Mountline mark. The controls change the visible conversation and illustration without autoplaying sound. The owner can move through a list while reading summaries and transcripts beside it. On a phone the detail opens as a sheet. Websites get a wider display further down the page, with less prominence on first arrival.

## Reference audit

I inspected the rendered desktop and phone layouts, navigation, scrolling and product demonstrations on December 16, 2026.

| Reference | Design decision |
| --- | --- |
| [Render](https://render.com/) | A large headline and a single wide visual can carry the opening. Give a compact mobile example room to breathe instead of shrinking a desktop diagram. |
| [Notara](https://notara.ai/) | Show the task in context, then show the result. The most useful part of the demo is the change between the two states. |
| [Polar](https://polar.sh/) | Keep the surrounding surface quiet. Use light and depth to distinguish the selected item from the surrounding list. |
| [Vercel](https://vercel.com/) | Align text, controls and artwork to a few clear edges. Recompose the groups when the screen narrows. |
| [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/) | Keep destinations predictable, label controls, preserve reading order and return focus when dismissing a detail. |

## Try the flows

- Follow Maya’s question to the owner’s note. Compare the summary with the transcript. Mark it done, undo it, and filter completed callbacks.
- Open Receptionist, pause the example line and turn it back on. Demo settings resets the preview. These actions stay in memory.
- The businesses, callers, availability, phone numbers and statuses in the owner examples are fictional. They have no dial links. The marketing demo uses the existing Sam number only after a separate recording and privacy disclosure. Contact, identity, privacy and website-service links lead to the existing site.

## Verification

I reviewed full-page and first-screen captures in Chrome at 1440 × 900 and 390 × 844. For full-height client captures I expanded the browser to the content height so the fixed tab bar stays at the bottom. I also checked 320, 768, 1024, 1280 and 1920 px layouts, inspected WebKit renders, and tested keyboard, reduced motion, dialog focus return, filters, undo, demo reset and invalid routes. Automated axe checks covered the four starting screens and the interactive states. No call was placed and no inquiry was submitted.

The product preview uses the existing wordmark and Luke’s portrait. See [artwork and prompts](artwork.md) for both generated assets. The waveform is drawn in the browser.
