import { NextResponse } from "next/server"
import { saveWaitlistEmail, validateEmail, waitlistMode } from "@/lib/waitlist"

export async function GET() {
  return NextResponse.json({
    available: waitlistMode() === "file",
    mode: waitlistMode(),
    note:
      waitlistMode() === "file"
        ? "Local concept storage only. Not a production waitlist."
        : "No authorized durable waitlist backend is configured.",
  })
}

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ ok: false, message: "Send a JSON body with an email." }, { status: 400 })
  }

  const email = typeof body === "object" && body && "email" in body ? String(body.email) : ""
  const invalid = validateEmail(email)
  if (invalid) {
    return NextResponse.json({ ok: false, message: invalid }, { status: 400 })
  }

  try {
    const result = await saveWaitlistEmail(email)
    if (!result.ok) {
      const status = result.reason === "unavailable" ? 503 : 400
      return NextResponse.json({ ok: false, message: result.message }, { status })
    }
    return NextResponse.json({
      ok: true,
      duplicate: result.duplicate,
      message: result.duplicate
        ? "That email is already on this local concept list."
        : "Saved on this local concept preview only.",
    })
  } catch {
    return NextResponse.json(
      { ok: false, message: "The local waitlist store could not be written. Try again." },
      { status: 500 },
    )
  }
}
