"use server"
import { owner, clear, exchange, settingsSchema } from "@/lib/customer/runtime"
import { revalidatePath } from "next/cache"
import { z } from "zod"
export async function enter(slug: string, value: string, password = "") {
  return typeof value === "string" && (await exchange(slug, value, password))
}
export async function leave(slug: string) {
  await clear(slug)
}
export async function callback(slug: string, id: string, done: boolean) {
  if (
    typeof done === "boolean" &&
    z.string().uuid().safeParse(id).success &&
    (await owner(slug, "callback", { id, done }))
  ) {
    revalidatePath("/w/" + slug, "layout")
    return { ok: true as const, doneIds: [] as string[] }
  }
  return { ok: false as const, error: "This callback changed or access expired. Refresh before trying again." }
}
export async function edit(slug: string, input: unknown) {
  const command = z
    .discriminatedUnion("op", [
      z.object({ op: z.literal("alerts"), value: z.boolean() }),
      z.object({ op: z.literal("pause"), value: z.boolean() }),
      z.object({ op: z.literal("support"), message: z.string().trim().min(1).max(4000) }),
      z.object({ op: z.literal("settings"), version: z.number().int(), settings: settingsSchema }),
    ])
    .safeParse(input)
  if (!command.success) return false
  const { op, ...args } = command.data
  if (!(await owner(slug, op, args))) return false
  revalidatePath("/w/" + slug, "layout")
  return true
}
