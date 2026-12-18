# Mountline · Unified design review

The public site uses Daybreak’s warm light palette, first-person copy and editorial type. A photograph of Lake Grapevine places the business in North Texas. The homepage gives one line of the headline to the italic serif. The waveform takes over when the story turns to Sam.

The client app uses Frequency’s sidebar and split inbox alongside Daybreak’s callback queue. The same fictional repair call connects the public example to the owner’s workflow. The visual test is whether the owner can move from “Who needs me?” to “What did they ask for?” without losing their place.

## Review the interactive preview

Start the local server with `npm run dev -- --hostname localhost --port 3467`. These routes are available in development only.

| Screen | What to try |
| --- | --- |
| [Homepage](http://localhost:3467/directions/unified) | Try the website and Google profile views for the fictional bakery. Switch the device appearance and check that marketing stays light. |
| [Sam](http://localhost:3467/directions/unified/sam) | Step through Repair, Service area or Transfer. Open the final note to see that caller in the app. “Call the demo” opens a disclosure before offering the existing real demo number. |
| [Owner overview](http://localhost:3467/directions/unified/overview) | Mark a callback done, undo it and open the receptionist settings. Use the appearance controls in Settings or the desktop sidebar. |
| [Call inbox](http://localhost:3467/directions/unified/calls) | Search by name, reason or town. Filter by callback status. Use the arrow keys in the desktop list to read successive calls. |
| [Maya’s call](http://localhost:3467/directions/unified/overview/maya) | Compare the summary and transcript. Dismiss the sheet with Escape or the close button. |
| [Mountline ID](http://localhost:3467/directions/unified/id) | Continue with the fixed fictional account, enter the sample code shown on screen and open the demo workspace. No email or real authentication is involved. |

All workspace records and status changes are fictional. Reloading resets call activity. Only the local appearance preference persists. Contact, privacy and website-service links still lead to the existing pages. The public demo number is separate from the examples in the app, which have no dialing action.

The preview leaves the internal console, live sign-in, tenant access, call handling and inquiry flows untouched. For a future administration review, carry forward the compact sidebar, selected row and adjacent reading pane. Reserve the larger welcome treatment for the owner app.

## Photography

- [Lake Grapevine](https://commons.wikimedia.org/wiki/File:Lake_Grapevine_(52551182908).jpg) by [Shiva Shenoy](https://www.flickr.com/photos/shivashenoy/52551182908/), photographed December 2, 2022. Licensed under [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/). Resized and encoded as WebP. The page crops it responsively and overlays a gradient. The photo credit in the hero leads to the attribution and license in the footer.
- [Artisan baguettes](https://unsplash.com/photos/PlwaAywFII0) by Balint Mendlik, photographed in Budapest, used under the [Unsplash License](https://unsplash.com/license). Resized and encoded as WebP. This photograph appears only inside a fictional bakery example.
- Luke’s portrait and the Mountline ridge mark come from the project. Sam’s waveform is drawn procedurally in the browser. The earlier generated artwork remains confined to the original comparison routes.
