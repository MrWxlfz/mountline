/** Public copy for Mountline. Keep the placeholder check in sync with lib/placeholders.ts. */
/** The rebrand notice ("Notice something new?") stops showing for everyone after this date. */
export const REBRAND_NOTICE_UNTIL = "2027-01-31"

export type ServiceKey = "web" | "map" | "ads" | "call"

export type ServicePane = {
  key: ServiceKey
  tab: string
  title: string
  sub: string
  chips: readonly { label: string; live?: boolean }[]
  ask?: string
  steps: readonly string[]
  result: string
  footNote?: string
}

export const site = {
  name: "Mountline",
  url: "https://mountline.dev",

  person: {
    name: "Luke Nordin",
    firstName: "Luke",
    initial: "L",
    photo: "/luke.jpg",
    photoAlt: "Luke Nordin, founder of Mountline",
    town: "Keller, Texas",
  },

  contact: {
    email: "hello@mountline.dev",
    title: "Tell me about your business.",
    lead: "Questions about Sam, a website, or your Google listing all start here.",
    note: "Prefer email? hello@mountline.dev",
  },

  // The example business in every mockup. Labeled in the footer; never presented as a client.
  example: {
    business: "Oak & Ember",
    disclaimer: "Oak & Ember is an example business.",
  },

  announce: {
    text: "Meet Sam, an AI receptionist for businesses that can't always get to the phone. Early access is open.",
    dismiss: "Dismiss announcement",
  },

  rebrand: {
    lead: "Notice something new?",
    text: "I updated the logo from",
    logosLabel: "the old triangle logo to the new mountain-line logo",
    dismiss: "Dismiss",
  },

  nav: [
    { href: "/receptionist", label: "Sam" },
    { href: "/websites", label: "Websites" },
    { href: "/#about", label: "About" },
    { href: "/contact", label: "Contact" },
  ],
  home: "Mountline home",
  skip: "Skip to content",
  menu: "Sections",
  faq: "FAQ",
  allQuestions: "See all questions",
  websiteQuestion: "How much does a website cost?",
  websiteAnswer: "Website, from $230. Designed and written with you. Fast and easy to use on a phone. Hosting and small edits: $25/month.",

  sam: {
    early: "Early access",
    hear: "Hear Sam",
    try: "Try Sam free during early access",
    number: "(817) 482-0677",
    tel: "tel:+18174820677",
    title: "For the calls you can't get to.",
    lead: "Missed calls are missed jobs. Sam picks up in your business's name, takes down what the caller needs, and sends you the details so you can call back.",
    note: "Call Sam at (817) 482-0677 and talk like a customer would. Sam works for North Texas Air, a fictional HVAC business. You'll be talking to an AI, and calls to this line are recorded.",
    trust: "Early access · Hear it before you decide · Switch back anytime",
    fallback: ["If Sam doesn't pick up, ", "send the form", " and I'll get back to you."],
    example: "Here's the idea",
    label: "Example call, not a real customer",
    lines: [
      ["Sam", "Thanks for calling North Texas Air, this is Sam. How can I help?"],
      ["Caller", "My AC stopped blowing cold."],
      ["Sam", "I'm sorry to hear that. Can I get your name and the best number to reach you?"]
    ],
    summary: ["New request.", "Maya R. says her AC isn't cooling.", "Callback number: (817) ***-**42."],
    listen: "The real thing is one tap away. Hear Sam.",
    how: "How Sam works",
    steps: [
      ["Answers in your name.", "When you're after hours or on a job, Sam picks up as your business."],
      ["Asks the right questions.", "Sam finds out what's wrong, where they are, and how to reach them."],
      ["Sends you the details.", "You get a clear summary so you can call back."]
    ],
    testing: "Sam is still in early access. I'll tell you exactly what works today and what I'm still testing.",
    trial: "Trying Sam, step by step",
    trialSteps: [
      ["Tell me about your business.", "Fill out the short form. You'll get an email right away letting you know I got it."],
      ["A quick walkthrough call with me.", "You hear Sam, I show you how it works on my screen, learn how your calls work today, and answer your questions."],
      ["Try Sam free for 7 days.", "Up to 60 minutes of calls. I'll walk you through turning on call forwarding on your own phone, so your number and your current setup stay the same."],
      ["Switch back anytime.", "Turn call forwarding off and your calls ring like they always have."]
    ],
    terms: "Free to try during early access. After the trial, we'll talk through options together, and nothing is charged without your written OK.",
    closing: "Hear it for yourself.",
    pageTitle: "For the calls you can't get to.",
    pageLead: "Sam answers calls when you can't, finds out what the caller needs, and sends you the details. It's early access, so I'll tell you what works today and what I'm still testing.",
    pageNote: "Call Sam at (817) 482-0677. You'll reach Sam at North Texas Air, a fictional HVAC business. Try it like a real customer would: ask about a broken AC, ask for a callback. Sam will tell you it's a demo line and that calls are recorded.",
    today: ["What Sam does today.", "Takes down the request and sends it to you. What Sam doesn't do yet: book jobs, quote prices, or take payments."],
    faq: [
      ["Will callers know it's an AI?", "Yes. Sam tells callers it's an AI and that calls are recorded. On the demo line, Sam says: \"...this is Sam. This is a demo line, and calls are recorded.\""],
      ["Are calls recorded?", "Yes. Calls to Sam are recorded so I can check how Sam did and make it better. The details from each call go to you."],
      ["Does it sound like a robot?", "Call the demo line and decide for yourself."],
      ["Does it book jobs?", "Right now it takes down the request and sends it to you. You call back."],
      ["Is it really free?", "Yes. Sam is free to try during early access: 7 days, up to 60 minutes of calls, whichever comes first."],
      ["What happens after the trial?", "We'll talk through the options together. Nothing is charged without your written OK."],
      ["Will it mess with my phone setup?", "No. You keep your number. I'll walk you through turning on call forwarding on your own phone, so calls you can't get to go to Sam. To switch back, you turn forwarding off."],
      ["How do we get started?", "Fill out the form. You'll get an email right away, and I'll reach out soon to set up a quick walkthrough call."],
      ["What if something goes wrong?", "You can switch back anytime by turning call forwarding off. For questions, you'll get quick automated help first, and I step in personally for anything important."],
      ["What happens to my information?", "It's used to follow up with you about Sam and nothing else. Details are on the privacy page (/privacy)."]
    ]
  },

  form: {
    title: "Try Sam on your line.",
    lead: "Tell me about the business. I'll write back to set up a short walkthrough call.",
    name: "Name",
    business: "Business name",
    trade: "Trade",
    trades: [
      "HVAC",
      "Plumbing",
      "Garage door",
      "Electrical",
      "Roofing",
      "Landscaping",
      "Salon or personal care",
      "Restaurant or food",
      "Other"
    ],
    phone: "Phone (optional)",
    email: "Email",
    heard: "How'd you hear about us?",
    sources: [
      "Instagram",
      "Email from Mountline",
      "Nextdoor",
      "A friend or neighbor",
      "Google",
      "Other"
    ],
    sending: "Sending…",
    privacy: "I'll only use this to follow up about Sam. You'll get an email right away, then I'll reach out to set up a quick walkthrough call. Nothing starts automatically. Privacy note: /privacy.",
    success: "Thanks, I got it. Check your email for a note from us. I'll reach out soon to set up a walkthrough call. Want to hear Sam first? Call Sam at (817) 482-0677.",
    error: "Something went wrong. Email me at hello@mountline.dev instead."
  },

  websites: {
    title: "A website that does your business justice.",
    lead: "I build websites, set up Google listings, and run local ads for businesses around Keller. The work is great in person. It should look that way when someone searches.",
    ask: "Ask about yours",
    eyebrow: "Also from Mountline",
    shortTitle: "Websites and Google listings that do your business justice",
    intro: "I build websites, set up Google listings, and run local Facebook and Instagram ads for businesses around Keller. I'll give you a flat price in writing before I start.",
    see: "See websites",
    examples: "Example projects",
    message: "Message from Dana",
    faq: [
      ["How much does it cost?", "Starting prices are listed above. After we talk, I'll send you the exact scope and price to approve before anything starts."],
      ["How long does it take?", "It depends on the project. I'll give you a realistic timeline before we start, and I'll let you know right away if anything changes."],
      ["Do I need to write the website myself?", "Nope! I'll ask you a few questions, write a first draft in your voice, and we'll adjust it until it feels right."],
      ["Can you fix my current website?", "Yes. Some sites need a rebuild, and some just need a few things fixed. Send me the link and I'll give you my honest take."],
      ["Do you work with established businesses?", "Definitely! Plenty of great businesses have been around for years and just haven't had time to update things online. That's exactly where I can help."],
      ["Do I own my website?", "Yes! Your domain, your website, and your Google listing are all in your name. If you ever want to move on, you take everything with you."],
      ["Who would I actually be working with?", "Me. I oversee every project and make the final call on everything. I also use AI assistants to help with some of the behind-the-scenes work, so a message might sometimes come from one of them. It will always say so, and I check the work before it goes out."],
      ["Do you meet in person?", "We'll start with email or a quick call. If meeting in person makes sense later, we can work it out together."]
    ]
  },

  privacy: {
    title: "Privacy, in plain words",
    sections: [
      ["What the form collects:", "your name, business name, trade, phone number (if you add it), email, how you heard about us, and which link brought you to the site."],
      ["Why:", "to reply to your request about Sam and set up your walkthrough and trial. That's it."],
      ["Who sees it:", "me and the AI assistants that help me run Mountline. It goes to our business email (hello@mountline.dev, hosted by Purelymail). I don't sell it or share it with advertisers."],
      ["Website visits:", "I use Vercel Web Analytics to count visits to the site. It doesn't use cookies and doesn't build a profile of you."],
      ["Calls to Sam:", "calls to the demo line and to trial lines are recorded so I can check and improve Sam. Trial call details go to the business that was called."],
      ["Opting out and deleting:", "email hello@mountline.dev and I'll stop contacting you and delete your request."],
      ["How long I keep it:", "12 months, then I delete it. You can ask me to delete it sooner."]
    ]
  },

  mockup: {
    stageLabel: "Example business",
    site: {
      url: "oakandember.com",
      logo: "Oak & Ember",
      links: ["Menu", "Hours", "Visit"],
      eyebrow: "Main St, Keller",
      headlineStart: "Fresh bread, ",
      headlineEm: "every",
      headlineEnd: " morning.",
      body: "Sourdough, pastries, and all your usual favorites, baked before sunrise and ready for pickup.",
      pickup: "Order for pickup",
    },
    google: {
      bar: "Google Business Profile",
      name: "Oak & Ember Bakery",
      meta: "Bakery · 214 Main St, Keller, TX",
      open: "Open",
      closes: " · Closes 3 PM",
      actions: ["Call", "Directions", "Website", "Order"],
    },
  },

  towns: {
    title: "I'm based in Keller, so I'm never far away.",
    items: [
      { name: "Keller", zip: "76248" },
      { name: "Southlake", zip: "76092" },
      { name: "Roanoke", zip: "76262" },
      { name: "Trophy Club", zip: "76262" },
      { name: "Colleyville", zip: "76034" },
      { name: "Grapevine", zip: "76051" },
    ],
  },

  what: {
    eyebrow: "What I do",
    lead: "A website, a Google listing, and local ads should do one job: help people find a business and decide to come in. I set them up so they work together.",
    feats: [
      { icon: "phone", label: "Built for phones first" },
      { icon: "chat", label: "Written in your voice" },
      { icon: "pin", label: "Google Business Profile setup" },
      { icon: "ads", label: "Local Facebook & Instagram ads" },
      { icon: "camera", label: "Photos of your actual place" },
      { icon: "call", label: "AI call answering", soon: "Early access" },
    ],
    panes: [
      {
        key: "web",
        tab: "Website",
        title: "Website",
        sub: "A great first impression, and an easy next step.",
        chips: [{ label: "Demo", live: true }, { label: "oakandember.com" }, { label: "Example business" }],
        ask: "Our bakery is great in person. Can our website feel that way too?",
        steps: [
          "Put the menu, hours, and story where people look first",
          "Wrote the copy with Dana so it sounds like the bakery",
          "Made \"Order for pickup\" one tap away on every page",
          "Built the whole thing for phones first",
        ],
        result: "Now people can check the hours, see what's baking, and order ahead in a few taps.",
        footNote: "This is an example project, not a real client.",
      },
      {
        key: "map",
        tab: "Google",
        title: "Google listing",
        sub: "The right details, right when someone's deciding where to go.",
        chips: [{ label: "Demo", live: true }, { label: "Google Business Profile" }, { label: "Example business" }],
        ask: "People keep finding the wrong hours online. Can we clean that up?",
        steps: [
          "Confirmed the business details and who owns the listing",
          "Fixed the regular and holiday hours",
          "Added photos of the shop and the bread",
          "Set up the right categories, services, and regular posts",
        ],
        result: "Everything on the listing is accurate now, so customers can trust what they see.",
        footNote: "I won't promise you a ranking. I'll make sure everything is right.",
      },
      {
        key: "ads",
        tab: "Ads",
        title: "Facebook & Instagram ads",
        sub: "A good reason for your neighbors to stop scrolling.",
        chips: [{ label: "Demo", live: true }, { label: "Example business" }],
        steps: [
          "Showed them to people who live nearby",
          "Stayed within the budget Dana set",
          "Made it easy to order or ask a question",
        ],
        result: "A simple local campaign with a clear offer, the right audience, and a budget Dana controls.",
        footNote: "Nothing gets spent without your OK.",
      },
      {
        key: "call",
        tab: "Calls",
        title: "AI receptionist",
        sub: "Someone to pick up when your hands are full.",
        chips: [{ label: "Example business" }, { label: "Early access" }],
        ask: "What happens when the phone rings during the morning rush?",
        steps: [
          "Answers in the bakery's name",
          "Takes down the question or order",
          "Writes up the request for Dana",
        ],
        result: "This one is still in early access. Ask me what's working today and what I'm still testing.",
      },
    ] satisfies ServicePane[],
  },

  how: {
    eyebrow: "How it works",
    title: "Simple, and you'll always know where things stand",
    steps: [
      {
        n: "01",
        title: "We talk first",
        body: "Tell me about your business and what you'd like to improve. We can start by email or a quick call.",
      },
      {
        n: "02",
        title: "I build it",
        body: "I'll keep you updated as I go and send you a private preview as soon as there's something to see.",
      },
      {
        n: "03",
        title: "You sign off",
        body: "We go through it together and fix anything that isn't right. Nothing goes live until you're happy with it.",
      },
      {
        n: "04",
        title: "I stick around",
        body: "Launch day isn't the end. When your hours, menu, or plans change, send me a message.",
      },
    ],
  },

  pricing: {
    eyebrow: "Pricing",
    title: "Clear pricing, before any work starts",
    plans: [
      {
        key: "web",
        name: "Website",
        before: "from",
        price: "$230",
        includes: ["Designed and written with you", "Fast and easy to use on a phone", "Hosting and small edits: $25/month"],
      },
      {
        key: "map",
        name: "Google listing",
        price: "$100",
        after: "one time",
        includes: ["Setup and verification help", "Accurate hours, photos, and services", "Linked to your website"],
      },
      {
        key: "ads",
        name: "Facebook & Instagram ads",
        price: "$150",
        after: "/ month + ad spend",
        includes: ["Ads made from your real work", "Aimed at people nearby", "Cancel anytime"],
      },
    ] as readonly { key: "web" | "map" | "ads"; name: string; before?: string; price: string; after?: string; includes: readonly string[] }[],
    note: "Every project gets a flat price in writing before I start, so there are no surprises on the invoice. Ad spend goes straight to Meta, never through me.",
  },

  about: {
    eyebrow: "Meet Luke",
    title: "Hey, I'm Luke!",
    sign: "Founder of Mountline",
    body: [
      "I'm 15, I live in Keller, and I've been building things for as long as I can remember: websites, apps, whatever I can get my hands on. I care a lot about good design, and I love it when something I make actually helps someone.",
      "I started Mountline because the best businesses around Keller often have the worst websites. Wrong hours, confusing pages, buttons that don't go anywhere. Those businesses deserve better, and so do the people trying to find them.",
      "I personally oversee every project, from the first conversation to the final details. I also use AI assistants to help with some of the behind-the-scenes work, and I check everything before it goes out. If an assistant ever writes to you, it will say so.",
    ],
  },

  footer: {
    contactTitle: "Contact",
    privacy: "Privacy",
    area: "Keller · Southlake · DFW",
    blurb: "Websites, Google listings and Sam for local businesses in Keller, Texas.",
    login: "Client login",
    loginHref: "/id",
  },

  // /luke, the page people open from a QR code or a link. First person, like the homepage.
  card: {
    homeLink: "mountline.dev",
    role: "Founder, Mountline",
    place: "Keller, Texas",
    line: "I'm 15, and I live in Keller. I build websites, Google listings, and Sam for businesses here.",
    scanTitle: "Scanned my card? Nice to meet you.",
    actions: {
      call: "Call Sam",
      email: "Email",
      site: "Visit site",
      save: "Save contact",
      saveDetail: "vCard",
    },
    demos: {
      eyebrow: "See what I've built",
      title: "Concept sites for local businesses",
      kind: "Concept site",
      open: "Open",
      unpublished: "Not published yet",
      note: "These are concept previews I made, not official websites, unless the business approves them.",
      // Same seven demo sites and addresses as before. The HVAC build isn't published yet, so its row
      // still links to the address, and the row says "Not published yet" instead of Open.
      items: [
        { title: "Barber shop", initials: "Ba", tint: "#E8EFFD", href: "https://barber.mountline.dev" },
        { title: "Dog grooming", initials: "Dg", tint: "#E6F3EC", href: "https://ruffscrubdemo.mountline.dev" },
        { title: "Restaurant", initials: "Re", tint: "#FCEBDF", href: "https://slidersdemo.mountline.dev" },
        { title: "Auto detailing", initials: "Ad", tint: "#F3E8FB", href: "https://autodemo.mountline.dev" },
        { title: "Church", initials: "Ch", tint: "#FBEAF1", href: "https://churchdemo.mountline.dev" },
        { title: "Commercial cleaning", initials: "Cc", tint: "#E5F4F6", href: "https://cleaningdemo.mountline.dev" },
        { title: "HVAC", initials: "Hv", href: "https://hvacdemo.mountline.dev", unpublished: true },
      ] as readonly { title: string; initials: string; tint?: string; href: string; unpublished?: boolean }[],
    },
    why: {
      eyebrow: "Why I gave you this card",
      title: "I think I can help",
      body: "Something about your business stood out to me. Maybe the work is great but the website doesn't show it, or people can't find you on Google, or calls are slipping through. That's what I fix.",
    },
    services: {
      eyebrow: "What I do",
      title: "Built by a local, for locals.",
      items: [
        { key: "web", title: "Websites", body: "Fast on a phone, written with you, and easy to book from." },
        { key: "map", title: "Google listing", body: "Hours, photos, and services set up right so people nearby find you." },
        { key: "ads", title: "Facebook & Instagram ads", body: "Ads made from your real work." },
        { key: "call", title: "AI receptionist", soon: "Early access", body: "Answers the calls you miss and writes up what each caller needs." },
      ] as readonly { key: "web" | "map" | "ads" | "call"; title: string; soon?: string; body: string }[],
    },
    fit: {
      title: "A good fit",
      line: "For salons, cafés, auto shops, dentists, contractors, boutiques… and you.",
    },
    footer: { place: "Mountline · Keller, Texas", home: "Home", email: "Email" },
  },

  // Lines from Mountline's brand film, plus the few sentences the new pages needed.
  // Example businesses here are illustrations, never clients.
  story: {
    heroEyebrow: "Keller, Texas",
    heroTitle: "Get found.",
    heroLine: "Get ",
    heroEm: "chosen.",
    heroLead: "Websites that feel like you. Google listings people actually find. And Sam, who picks up when you can't. All built right here in Keller.",
    problemBefore: "You're ",
    problemEm: "great",
    problemAfter: " at what you do.",
    problemLead: "Customers look a business up before they walk in. Getting found is the harder part.",
    search: "open now near me",
    listingSearch: "dentist near me",
    answered: "Sam answered",
    bubble: "Thanks for calling Northgate Builders, this is Sam. How can I help?",
    now: "Now",
    exampleLocals: "Example local businesses",
    locals: [
      { name: "Lumen Hair Studio", trade: "Salon", status: "Walk-in waiting" },
      { name: "Oak & Ember Bakery", trade: "Café · Bakery", status: "Pickup order" },
      { name: "Ridgeline Auto", trade: "Auto shop", status: "Phone ringing" },
      { name: "Maple Street Dental", trade: "Dental office", status: "New patient call" },
      { name: "Northgate Builders", trade: "Contractor", status: "Quote request" },
      { name: "Juniper & Co.", trade: "Boutique", status: "Phone ringing" },
    ],
    websitesEyebrow: "01  /  Websites",
    websitesBefore: "Websites that feel like ",
    websitesEm: "you.",
    listingsEyebrow: "02  /  Google listings",
    listingsBefore: "Google listings people actually ",
    listingsEm: "find.",
    dental: { name: "Maple Street Dental", meta: "Dentist · Keller, TX", open: "Open", closes: " · Closes 5 PM", status: "Details up to date" },
    samEyebrow: "03  /  Sam  ·  AI receptionist",
    samBefore: "Sam answers when you ",
    samEm: "can't.",
    requestTitle: "New request for Northgate Builders",
    requestRows: [
      ["Request", "Kitchen remodel quote"],
      ["Name", "Chris M."],
      ["Best time", "Weekday mornings"],
      ["Callback", "(817) ··· ····"],
    ] as const,
    kellerTitle: "Practical tech, built right here in Keller",
    kellerCoord: "32.9346° N  ·  97.2517° W",
    typesBefore: "For salons, cafés, auto shops, dentists, contractors, boutiques…",
    typesEm: "and you.",
    closeBefore: "A Keller business,",
    closeAfter: "easy to ",
    closeEm: "find.",
    voiceOnly: "The demo is voice only.",
    menuOpen: "Open menu",
    menuClose: "Close menu",
  },

  metadata: {
    title: "Mountline · Get found. Get chosen.",
    description: "I build websites, set up Google listings, and run Sam, an AI receptionist, for local businesses in Keller and North Texas.",
  },

  homePage: {
    title: "Get found. Get chosen.",
    lead: "I build websites, set up Google listings, and run Sam, an AI receptionist, for local businesses in Keller and North Texas.",
    primary: "Talk to Luke",
    primaryHref: "/contact",
    secondary: "Call the demo line",
    disclosure: "Demo line: (817) 482-0677. You'll talk to Sam, an AI receptionist, at a fictional HVAC business. Calls are recorded.",
    servicesTitle: "Three ways to bring in more business",
    services: [
      {
        title: "Websites",
        body: "A fast, clear site written with you, built for phones first. Hours, services and how to reach you, where people look.",
        href: "/websites",
        link: "See websites",
      },
      {
        title: "Google listing",
        body: "Your Business Profile set up and verified, with the right hours, photos, categories and services. I won't promise a ranking. I'll make sure everything is right.",
        href: "/websites#google",
        link: "See Google listings",
      },
      {
        title: "Sam, AI receptionist",
        aside: "Early access",
        body: "When you can't get to the phone, Sam answers in your business's name, answers common questions, takes a message or transfers the call, and sends you what the caller needed.",
        href: "/receptionist",
        link: "How Sam works",
      },
    ],
    howTitle: "How it works",
    how: [
      ["We talk.", "Tell me about your business and what isn't working. Email or a short call."],
      ["I build it.", "You get a private preview as soon as there's something to see. Nothing goes live until you approve it."],
      ["I stay on it.", "When your hours, menu or plans change, send me a message."],
    ],
    aboutTitle: "I'm Luke.",
    about: [
      "I'm 15 and I live in Keller. I started Mountline because a lot of great local businesses are hard to find online: wrong hours, slow sites, phones that ring out.",
      "I oversee every project myself. I use AI assistants for some behind-the-scenes work. If one ever writes to you, it says so, and I check everything before it goes out.",
    ],
    aboutNote: "Based in Keller. Working with businesses in Southlake, Roanoke, Trophy Club, Colleyville and Grapevine.",
    closeTitle: "Tell me about your business.",
    closeNote: "Or email hello@mountline.dev.",
    exampleLabel: "Example",
    exampleCaption: "Example. This is the summary Sam sends after a call to the demo line.",
    example: {
      kicker: "New message from Sam",
      time: "Today, 9:12 AM",
      name: "Maya R.",
      summary: "Her AC stopped cooling this morning. She'd like someone out today if possible.",
      rows: [
        ["Callback", "(817) ••••-••42"],
        ["Best time", "This afternoon"],
        ["Address", "Keller, near Bear Creek Pkwy"],
        ["Outcome", "Took a message"],
      ],
    },
  },

  contactPage: {
    interestsLabel: "What can I help with?",
    interests: [
      ["sam", "Sam, AI receptionist"],
      ["website", "Website"],
      ["google", "Google listing"],
      ["other", "Something else"],
    ],
    name: "Name",
    business: "Business name",
    email: "Email",
    phone: "Phone",
    trade: "Type of business",
    message: "Anything I should know?",
    messageHint: "Optional, unless Something else is your only choice.",
    heard: "How did you hear about Mountline?",
    send: "Send",
    sending: "Sending…",
    privacy: "I'll only use this to reply to you.",
    privacyLink: "Privacy",
    success: "Thanks, {first}. You'll get a confirmation email, and I'll reply.",
    successSam: "Want to hear Sam now? Call (817) 482-0677.",
    error: "Couldn't send that. Email hello@mountline.dev and I'll take it from there.",
    prefer: "Prefer email?",
    pricing: "Pricing on request.",
  },
} as const

export const generalAcknowledgment = {
  subject: "Got your note",
  text: `Hi {first name},

Thanks for writing. I have your note, and I'll reply.

If this wasn't you, or you'd rather not hear from us, just reply and let us know.

Luke Nordin
Mountline · mountline.dev · hello@mountline.dev`,
} as const

export const samAcknowledgment = {
  subject: "Got your request to try Sam",
  text: `Hi {first name},

Thanks for asking to try Sam, the AI receptionist from Mountline. Your request came through, and we're on it. Luke will reach out soon to set up a quick walkthrough call.

Want to hear Sam in the meantime? Call (817) 482-0677. It's a demo line for a fictional HVAC business, and calls are recorded.

If this wasn't you, or you'd rather not hear from us, just reply and let us know.

Ellis, Mountline's AI assistant, working with Luke Nordin
Mountline · mountline.dev · hello@mountline.dev`,
} as const

export const mailtoHref = `mailto:${site.contact.email}`

/** True until REBRAND_NOTICE_UNTIL has passed (the notice shows through the end of that day). */
export function rebrandNoticeActive(now = new Date()) {
  return now.getTime() < new Date(`${REBRAND_NOTICE_UNTIL}T23:59:59`).getTime()
}
