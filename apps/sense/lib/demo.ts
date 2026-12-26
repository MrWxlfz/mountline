export const objects = ["washer", "pet-food", "mailbox"] as const
export type SenseObject = (typeof objects)[number]

export const demoSteps = [
  "choose",
  "teach",
  "demonstrate",
  "learn",
  "detect",
  "notify",
] as const
export type DemoStep = (typeof demoSteps)[number]

export type ObjectProfile = {
  id: SenseObject
  name: string
  place: string
  image: string
  imageAlt: string
  prompt: string
  task: string
  event: string
  notification: string
  integration: string
  axis: string
  samples: number[]
}

export const profiles: Record<SenseObject, ObjectProfile> = {
  washer: {
    id: "washer",
    name: "Washing machine",
    place: "Laundry",
    image: "/assets/sense-on-washer.jpg",
    imageAlt: "Conceptual photograph of a Sense puck on a washing machine",
    prompt: "Tell me when the wash finishes.",
    task: "Recognize the end of a wash cycle",
    event: "Cycle finished",
    notification: "The wash looks finished.",
    integration: "Simulated home notice: laundry ready",
    axis: "Sample vibration, arbitrary units",
    samples: [
      0.08, 0.12, 0.18, 0.42, 0.71, 0.66, 0.74, 0.69, 0.8, 0.77, 0.62, 0.7, 0.55,
      0.48, 0.22, 0.14, 0.09, 0.07, 0.06, 0.05,
    ],
  },
  "pet-food": {
    id: "pet-food",
    name: "Pet food container",
    place: "Kitchen",
    image: "/assets/sense-on-pet-food.jpg",
    imageAlt: "Conceptual photograph of a Sense puck on a pet food container",
    prompt: "Tell me when the lid is opened.",
    task: "Recognize the container being opened",
    event: "Lid opened",
    notification: "The pet food container was opened.",
    integration: "Simulated reminder: check the bowl",
    axis: "Sample tilt, arbitrary units",
    samples: [
      0.04, 0.05, 0.06, 0.08, 0.2, 0.55, 0.82, 0.76, 0.4, 0.18, 0.1, 0.07, 0.05,
      0.05, 0.04, 0.04, 0.05, 0.04, 0.04, 0.04,
    ],
  },
  mailbox: {
    id: "mailbox",
    name: "Mailbox",
    place: "Entry",
    image: "/assets/sense-on-mailbox.jpg",
    imageAlt: "Conceptual photograph of a Sense puck on a mailbox door",
    prompt: "Tell me when mail arrives.",
    task: "Recognize the mailbox door opening and closing",
    event: "Mailbox opened",
    notification: "The mailbox was opened.",
    integration: "Simulated note: mail may have arrived",
    axis: "Sample door motion, arbitrary units",
    samples: [
      0.03, 0.04, 0.05, 0.3, 0.68, 0.9, 0.72, 0.28, 0.1, 0.06, 0.22, 0.64, 0.58,
      0.2, 0.08, 0.05, 0.04, 0.04, 0.03, 0.03,
    ],
  },
}

export function isSenseObject(value: string | null): value is SenseObject {
  return objects.includes(value as SenseObject)
}

export function isDemoStep(value: string | null): value is DemoStep {
  return demoSteps.includes(value as DemoStep)
}

export function interpretTask(object: SenseObject, text: string): {
  accepted: boolean
  reply: string
} {
  const normalized = text.trim().toLowerCase()
  if (!normalized) {
    return {
      accepted: false,
      reply: "Tell me the physical event you want this object to learn.",
    }
  }

  const profile = profiles[object]
  const keywords: Record<SenseObject, string[]> = {
    washer: ["wash", "cycle", "laundry", "finish", "done", "spin"],
    "pet-food": ["lid", "open", "food", "container", "feed", "bowl"],
    mailbox: ["mail", "letter", "package", "box", "arrive", "delivery"],
  }

  const hit = keywords[object].some((word) => normalized.includes(word))
  if (!hit) {
    return {
      accepted: false,
      reply: `This demonstration only recognizes a few sample tasks. For the ${profile.name.toLowerCase()}, try “${profile.prompt}”`,
    }
  }

  return {
    accepted: true,
    reply: `I’ll watch for that motion on the ${profile.name.toLowerCase()}. Show me the behavior once, using the sample demonstration.`,
  }
}
