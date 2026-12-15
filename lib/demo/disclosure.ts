/**
 * Spoken at the start of every demo call. The profile editor can change the words after this
 * sentence. It cannot remove or rewrite this sentence.
 */
export const AI_RECORDING_DISCLOSURE = "Hi, this is Sam, an AI receptionist. This call is recorded."

export function lockedGreeting(tail: string) {
  const rest = tail.replaceAll(AI_RECORDING_DISCLOSURE, " ").replace(/\s+/g, " ").trim()
  return rest ? `${AI_RECORDING_DISCLOSURE} ${rest}` : AI_RECORDING_DISCLOSURE
}

export function greetingKeepsDisclosure(greeting: string) {
  return greeting.startsWith(AI_RECORDING_DISCLOSURE) && /\bAI\b/.test(greeting) && /recorded/i.test(greeting)
}
