import { examples, type Example } from "./examples"

export const root = "/directions/unified"
export const slug = (call: Example) => call.name.split(" ")[0].toLowerCase()
export const findCall = (id?: string) => examples.find(call => slug(call) === id)
export const inboxLink = (call: Example, preview = false) => `${preview ? root : "/sample"}/calls/${slug(call)}`
