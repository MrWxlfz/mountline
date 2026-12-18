export type ReceptionistPresence = {
  state: "answering" | "call" | "paused" | "off" | "unset"
  label: string
  detail: string
  scope: "demo" | "line" | "none"
}

export type CallRow = {
  id: string
  simulated: boolean
  caller: string
  reason: string
  at: string
  day: string
  time: string
  outcome: string
  kind: "message" | "transferred" | "answered"
  callbackDisplay: string
  callbackTel: string | null
  fictional: boolean
  duration: string
  summary: string
  transcript: { role: "agent" | "caller"; text: string }[]
  bestTime: string
  address: string
  needsCallback: boolean
  inProgress: boolean
}

export type WorkspaceView = {
  waiting?: number
  latest?: string
  previewExit?: string
  access: { kind: "demo"; ends: string; review: boolean } | { kind: "trial"; ends: string } | { kind: "production" }
  base: string
  calls: CallRow[]
  doneIds: string[]
  slug: string
  shop: string
  city: string
  owner: string
  greeting: string
  paused: boolean
  presence: ReceptionistPresence
  live: { startedAt: string; caller: string } | null
  callbacks: CallRow[]
  recent: CallRow[]
  examples: CallRow[]
  callsError: boolean
}
