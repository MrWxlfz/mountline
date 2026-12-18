"use server"

import { revalidatePath } from "next/cache"
import { asDemoAdmin } from "@/lib/auth/admin"
import { saveDraft } from "@/lib/console/customers"

export async function provisionDraft(input: unknown) {
  const actor = await asDemoAdmin()
  if (!actor.ok) return actor.error
  const error = await saveDraft(actor.userId, input)
  if (!error) revalidatePath("/demo/businesses")
  return error
}
