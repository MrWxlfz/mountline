"use server"

import { asDemoAdmin } from "@/lib/auth/admin"
import { customerDirectory, customerEnabled } from "@/lib/console/customers"
import { rpc, material, settingsSchema } from "@/lib/customer/runtime"
import { verifyRoute } from "@/lib/customer/provider"
import { deliver } from "@/lib/customer/mail"
import { revalidatePath } from "next/cache"
import { z } from "zod"

const command = z.object({
  id: z.string().uuid(),
  version: z.number().int().positive(),
  op: z.enum(["save", "verify", "trial", "production", "suspend", "archive", "invite", "revoke", "retry"]),
  values: z.record(z.string(), z.string()),
})
export async function change(input: unknown) {
  const admin = await asDemoAdmin()
  if (!admin.ok || !customerEnabled()) return { error: "Administrator access required." }
  const { id, version, op, values } = command.parse(input)
  const row = (await customerDirectory()).find((w) => w.id === id)
  if (!row || row.version !== version) return { error: "This workspace changed. Reload before continuing." }
  const execute = (action: string, args: unknown) =>
    rpc("customer_command", { wid: id, expected: version, actor: admin.userId, op: action, args })
  try {
    let args: unknown = {}
    const invite = op === "invite" ? material(row.slug) : null
    if (op === "retry") {
      const detail = await rpc("customer_detail", { wid: id })
      if (!detail.alert || !["queued", "failed"].includes(detail.alert.state))
        return { error: "Check delivery before retrying." }
      const status = await deliver(detail.alert.id)
      revalidatePath("/demo/businesses/" + id)
      return status === "accepted"
        ? { message: "Mail server accepted the notification." }
        : { error: "Delivery unconfirmed. Check mail settings." }
    }
    if (op === "save") {
      const { email, ...raw } = values
      const parsed = settingsSchema.safeParse(raw)
      if (!parsed.success || !z.string().email().or(z.literal("")).safeParse(email).success)
        return { error: "Review the greeting, business details and email address." }
      args = { settings: parsed.data, email }
    }
    if (op === "verify") {
      if (!row.configuration?.saved) return { error: "Save Sam’s settings first." }
      try {
        args = { ...(await verifyRoute(row.slug)), revision: row.configuration.saved }
      } catch {
        await execute("failure", {})
        revalidatePath("/demo/businesses/" + id)
        return {
          error:
            "Verification failed. Check the dedicated number, webhook, agent version, voice and prompt. New calls are blocked until verification succeeds.",
        }
      }
    }
    if (op === "trial") args = { days: Number(values.days), seconds: Number(values.minutes) * 60 }
    if (invite) args = invite.args
    const result = await execute(op, args)
    revalidatePath("/demo/businesses", "layout")
    revalidatePath("/w/" + row.slug, "layout")
    if (invite)
      return {
        message: "New invitation ready. Save the link before leaving this page.",
        issued: { code: invite.code, token: invite.token, expires: result.expires },
      }
    return {
      message:
        op === "save"
          ? "Settings saved. Verify the line to use this revision."
          : op === "verify"
            ? "Provider configuration verified. The next eligible call will use this revision."
            : "Workspace updated.",
    }
  } catch {
    return {
      error:
        "Change not confirmed. Refresh to check the current state. Activation requires a recent verification and an eligible workspace.",
    }
  }
}
