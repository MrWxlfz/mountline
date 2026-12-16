import { FIXTURE_AUTO_SLUG, FIXTURE_DENTAL_SLUG } from "./fixture-owner.ts"
import { emptyOwnerApp, type OwnerAppState } from "./owner-settings.ts"
import { validateDemoProfile, type DemoProfile } from "./schema.ts"
import type { OwnerCall } from "./sample-data.ts"

export const FIXTURE_DENTAL_ID = "d1111111-1111-4111-8111-111111111111"
export const FIXTURE_AUTO_ID = "a2222222-2222-4222-8222-222222222222"
export const FIXTURE_DENTAL_SESSION = "d1111111-1111-4111-8111-111111111112"
export const FIXTURE_AUTO_SESSION = "a2222222-2222-4222-8222-222222222223"

export type DemoProfileRecord = {
  id: string
  createdAt: string
  updatedAt: string
  lastUsedAt: string | null
  createdBy: string
  slug: string | null
  paused: boolean
  profile: DemoProfile
  ownerApp: OwnerAppState
}

function mustProfile(input: unknown) {
  const result = validateDemoProfile(input)
  if (!result.success) throw new Error(result.errors.join(" "))
  return result.profile
}

const hours = (open: string, close: string, saturday: { open: string; close: string } | null) =>
  (["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const).map((day) => {
    if (day === "sun") return { day, closed: true, open: "08:00", close: "17:00" }
    if (day === "sat") {
      return saturday
        ? { day, closed: false, open: saturday.open, close: saturday.close }
        : { day, closed: true, open: "09:00", close: "13:00" }
    }
    return { day, closed: false, open, close }
  })

export const fixtureProfiles: DemoProfileRecord[] = [
  {
    id: FIXTURE_DENTAL_ID,
    createdAt: "2026-12-10T15:00:00.000Z",
    updatedAt: "2026-12-15T16:10:00.000Z",
    lastUsedAt: "2026-12-15T16:40:00.000Z",
    createdBy: "fixture-admin",
    slug: FIXTURE_DENTAL_SLUG,
    paused: false,
    ownerApp: emptyOwnerApp(),
    profile: mustProfile({
      businessName: "Keller Family Dental",
      spokenName: "Keller Family Dental",
      ownerFirstName: "Jordan",
      trade: "Dental office",
      industry: "dental",
      city: "Keller, Texas",
      websiteUrl: "https://kellerfamilydental.example",
      timezone: "America/Chicago",
      hours: hours("08:00", "17:00", { open: "08:00", close: "13:00" }),
      services: ["Cleaning and exam", "New patient visit", "Fillings", "Crowns", "Tooth pain visit"],
      serviceArea: ["Keller", "Southlake", "North Fort Worth"],
      collects: ["name", "callback", "need", "urgency"],
      collectCustom: "Insurance carrier",
      notes: "The office is in Keller. If someone is in pain, take the details and say the office will call them back. If it is an emergency, tell them to call 911.",
      pricingPolicy: "Never quote prices. The office confirms coverage and cost after they have the details.",
      brandColor: "#1F4B99",
      greetingTail: "Thanks for calling Keller Family Dental. What can I help with?",
      voiceId: "11labs-Grace",
      personality: "polished",
      faqs: [
        { q: "Do you take my insurance?", a: "I can note the carrier. The office confirms coverage. I can't quote a price or a copay." },
        { q: "Where are you?", a: "We're in Keller, Texas, and we see people from Keller, Southlake, and North Fort Worth." },
        { q: "I have a toothache. Can I be seen?", a: "I'll take a few details and the office gets them. If this is an emergency, call 911." },
      ],
      sampleCallers: [
        { name: "James Whitaker", issue: "New patient cleaning", urgency: "routine", outcome: "Request sent to the office" },
        { name: "Priya Shah", issue: "Swollen gum since yesterday", urgency: "urgent", outcome: "Request sent to the office" },
        { name: "Owen Blake", issue: "Asked which insurance carriers to mention", urgency: "routine", outcome: "Details sent to the office" },
        { name: "Nora Ellison", issue: "A crown came loose at dinner", urgency: "soon", outcome: "Request sent to the office" },
        { name: "Chris Dalton", issue: "Cold sensitivity on a back tooth", urgency: "routine", outcome: "Request sent to the office" },
        { name: "Maya Chen", issue: "A first visit for her son", urgency: "soon", outcome: "Request sent to the office" },
      ],
      avgJobValueCents: 28500,
      missedCallsPerWeek: 8,
      closeRatePct: 45,
      status: "ready",
    }),
  },
  {
    id: FIXTURE_AUTO_ID,
    createdAt: "2026-12-12T18:00:00.000Z",
    updatedAt: "2026-12-14T20:00:00.000Z",
    lastUsedAt: "2026-12-14T20:30:00.000Z",
    createdBy: "fixture-admin",
    slug: FIXTURE_AUTO_SLUG,
    paused: true,
    ownerApp: emptyOwnerApp(),
    profile: mustProfile({
      businessName: "Ridge Line Auto",
      spokenName: "Ridge Line Auto",
      ownerFirstName: "Chris",
      trade: "Auto repair",
      industry: "auto_repair",
      city: "Keller, Texas",
      websiteUrl: "",
      timezone: "America/Chicago",
      hours: hours("07:30", "18:00", { open: "08:00", close: "14:00" }),
      services: ["Oil change", "Brakes", "Check engine light", "A/C repair", "State inspection"],
      serviceArea: ["Keller", "Watauga", "Haslet"],
      collects: ["name", "callback", "address", "need", "urgency"],
      collectCustom: "",
      notes: "Ask what the car is doing, and whether they can get it to the shop. Sunday the shop is closed. Sam can still take a request.",
      pricingPolicy: "Never quote a price on the phone. The shop looks at the car and the owner follows up.",
      brandColor: "#8A3E24",
      greetingTail: "Thanks for calling Ridge Line Auto. What's going on with the car?",
      voiceId: "11labs-Adrian",
      personality: "casual",
      faqs: [
        { q: "Do you do inspections?", a: "Yes. I'll take your name and a time that works, and the shop confirms it." },
        { q: "How much is an oil change?", a: "I don't quote prices. I'll send the shop what you drive and they'll follow up." },
        { q: "Are you open Saturday?", a: "Saturday is 8 to 2. Sunday the shop is closed, and I can still take a request." },
      ],
      sampleCallers: [
        { name: "Marcus Hale", issue: "Brakes grinding on the highway", urgency: "urgent", outcome: "Request sent to the shop" },
        { name: "Dana Okonkwo", issue: "Oil change before a trip", urgency: "routine", outcome: "Request sent to the shop" },
        { name: "Luis Romero", issue: "Check engine light came on", urgency: "soon", outcome: "Request sent to the shop" },
        { name: "Helen Cho", issue: "A/C is blowing warm", urgency: "soon", outcome: "Details sent to the shop" },
        { name: "Ruth Alvarez", issue: "Needs a state inspection before the tags expire", urgency: "routine", outcome: "Request sent to the shop" },
        { name: "Ben Carter", issue: "The car pulls to the right", urgency: "soon", outcome: "Request sent to the shop" },
      ],
      avgJobValueCents: 45000,
      missedCallsPerWeek: 6,
      closeRatePct: 40,
      status: "ready",
    }),
  },
]

export function fixtureLiveCall(profile: DemoProfile): OwnerCall {
  return {
    id: "d1111111-1111-4111-8111-111111111113",
    source: "live",
    at: "2026-12-15T16:32:00.000Z",
    caller: "Elena Vasquez",
    issue: "Chipped a front tooth at lunch",
    urgency: "soon",
    outcome: "Took a message",
    kind: "message",
    afterHours: false,
    missedSaved: true,
    callbackLast4: "0142",
    durationMs: 86_000,
    summary: "Elena chipped a front tooth. Sam took her name and callback number and sent the request to the office. No time was confirmed.",
    transcript: [
      { role: "agent", text: profile.greeting },
      { role: "caller", text: "Hi, I chipped a front tooth at lunch. It's not bleeding, but it looks bad." },
      { role: "agent", text: "I'm sorry. I'll get this to the office. Are you a new patient, or have you been in before?" },
      { role: "caller", text: "I've been in before. Elena Vasquez." },
      { role: "agent", text: "Thank you, Elena. I can't hold a time from here. The office will get the details and follow up. Is the number you're calling from the best one?" },
      { role: "caller", text: "Yes, it ends in 0142." },
      { role: "agent", text: "Request sent to the office. Anything else I should pass along?" },
    ],
    extracted: [
      { label: "Caller", value: "Elena Vasquez" },
      { label: "Request", value: "Chipped front tooth" },
      { label: "Patient", value: "Existing" },
    ],
  }
}

export function fixtureSession(profileId: string) {
  const dental = profileId === FIXTURE_DENTAL_ID
  return {
    id: dental ? FIXTURE_DENTAL_SESSION : FIXTURE_AUTO_SESSION,
    profileId,
    startedAt: dental ? "2026-12-15T16:00:00.000Z" : "2026-12-14T20:00:00.000Z",
    endedAt: null,
    dialInActive: dental,
    dialInExpiresAt: dental ? "2026-12-22T18:00:00.000Z" : null,
    createdBy: "fixture-admin",
  }
}
