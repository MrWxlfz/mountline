import assert from "node:assert/strict"
import test from "node:test"
import { acknowledgment, handleSamRequest } from "../sam-request.ts"

const request = (overrides: Record<string, string> = {}) => {
  const data = new FormData()
  for (const [key, value] of Object.entries({
    name: "Anne-Marie Example", email: "owner@example.test", business: "Test business",
    trade: "Other", other: "Glass", heard: "Nextdoor", phone: "555",
    utm_source: "source", utm_medium: "medium", utm_campaign: "campaign", landing: "/", page: "/contact",
    ...overrides,
  })) data.set(key, value)
  return data
}

type Options = Parameters<typeof handleSamRequest>[1]

function fixture() {
  const sent: Parameters<Options["send"]>[0][] = []
  const slots = new Map<string, number>()
  const options: Options = {
    secret: "test-only", ip: "192.0.2.1",
    async reserve(key, limit) {
      assert.match(key, /^[a-f0-9]{64}$/)
      const count = slots.get(key) ?? 0
      if (count >= limit) return false
      slots.set(key, count + 1)
      return true
    },
    async send(message) { sent.push(message) },
  }
  return { options, sent, slots }
}

test("the honeypot, bad inputs and missing configuration cannot send mail", async () => {
  const { options, sent, slots } = fixture()
  assert.equal(await handleSamRequest(request({ company_website: "bot" }), options), "success")
  for (const [key, value] of Object.entries({
    name: "  ", email: "invalid", business: "bad\nsubject", trade: "unknown", other: "",
    heard: "invalid", phone: "a".repeat(31), utm_source: "a".repeat(151), page: "a\rb",
  })) assert.equal(await handleSamRequest(request({ [key]: value }), options), "error")
  assert.equal(await handleSamRequest(request(), { ...options, ip: null }), "error")
  assert.equal(await handleSamRequest(request(), { ...options, secret: undefined }), "error")
  assert.equal(sent.length, 0)
  assert.equal(slots.size, 0)
})

test("the internal message has attribution, followed by only the approved acknowledgment", async () => {
  const { options, sent } = fixture()
  assert.equal(await handleSamRequest(request(), options), "success")
  assert.equal(sent.length, 2)
  assert.equal(sent[0].to, "hello@mountline.dev")
  assert.equal(sent[0].subject, "Sam trial request: Test business")
  assert.equal(sent[0].replyTo, "owner@example.test")
  for (const value of request().values()) assert.ok(sent[0].text.includes(String(value)))
  assert.deepEqual(sent[1], {
    to: "owner@example.test", replyTo: "hello@mountline.dev",
    subject: "Got your request to try Sam",
    text: `Hi Anne-Marie,

Thanks for asking to try Sam, the AI receptionist from Mountline. Your request came through, and we're on it. Luke will reach out soon to set up a quick walkthrough call.

Want to hear Sam in the meantime? Call (817) 482-0677. It's a demo line for a fictional HVAC business, and calls are recorded.

If this wasn't you, or you'd rather not hear from us, just reply and let us know.

Ellis, Mountline's AI assistant, working with Luke Nordin
Mountline · mountline.dev · hello@mountline.dev`,
  })
})

test("a website inquiry skips the trade list and sends the general note", async () => {
  const { options, sent } = fixture()
  const data = new FormData()
  data.set("name", "Anne-Marie Example")
  data.set("email", "owner@example.test")
  data.set("business", "Test business")
  data.set("phone", "")
  data.set("message", "The hours on the site are wrong.")
  data.append("interests", "website")
  data.append("interests", "google")
  assert.equal(await handleSamRequest(data, options), "success")
  assert.equal(sent[0].subject, "Note from Test business")
  assert.match(sent[0].text, /Interests: website, google/)
  assert.match(sent[0].text, /hours on the site are wrong/)
  assert.equal(sent[1].subject, "Got your note")
  assert.doesNotMatch(sent[1].text, /within a day|in a minute|482-0677/)
})

test("something else, with no note, is refused", async () => {
  const { options, sent } = fixture()
  const data = new FormData()
  data.set("name", "Anne Example")
  data.set("email", "owner@example.test")
  data.set("business", "Test business")
  data.append("interests", "other")
  assert.equal(await handleSamRequest(data, options), "error")
  assert.equal(sent.length, 0)
})

test("the greeting uses only a short sanitized first word", () => {
  for (const name of ["https://example.org Foo", "www.example.org", "123", "---", "\u0000", "a@b.com"]) {
    assert.ok(acknowledgment(name).text.startsWith("Hi there,\n"))
  }
  assert.ok(acknowledgment(" O’Neil\nBcc: nobody").text.startsWith("Hi O’Neil,\n"))
  assert.ok(acknowledgment("É".repeat(60)).text.startsWith("Hi " + "É".repeat(40) + ",\n"))
})

test("the fourth IP request falls back and the same address only gets one ack across IPs", async () => {
  const { options, sent } = fixture()
  for (let i = 0; i < 3; i++) assert.equal(await handleSamRequest(request(), options), "success")
  assert.equal(await handleSamRequest(request(), options), "error")
  assert.equal(await handleSamRequest(request({ email: "Owner@example.test" }), { ...options, ip: "192.0.2.2" }), "success")
  assert.equal(sent.length, 5)
  assert.equal(sent.filter(m => m.to !== "hello@mountline.dev").length, 1)
})

test("the global cap stops the eleventh acknowledgment without dropping the request", async () => {
  const { options, sent } = fixture()
  for (let i = 1; i <= 11; i++) {
    const data = request({ email: `owner${i}@example.test` })
    assert.equal(await handleSamRequest(data, { ...options, ip: `192.0.2.${i}` }), "success")
  }
  assert.equal(sent.filter(m => m.to === "hello@mountline.dev").length, 11)
  assert.equal(sent.filter(m => m.to !== "hello@mountline.dev").length, 10)
  assert.equal(sent.at(-1)?.replyTo, "owner11@example.test")
})

test("an owner delivery failure stops the ack, but an ack failure preserves success", async () => {
  for (const failAt of [1, 2]) {
    const { options } = fixture()
    let calls = 0
    options.send = async () => { if (++calls === failAt) throw new Error("offline") }
    assert.equal(await handleSamRequest(request(), options), failAt === 1 ? "error" : "success")
    assert.equal(calls, failAt)
  }
})
