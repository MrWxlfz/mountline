import { owner } from "@/lib/customer/runtime"
import { presence } from "@/lib/customer/view"
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const row = await owner((await params).slug, "status")
  return Response.json(row ? { presence: presence(row), latest: row.latest ?? undefined } : null, {
    status: row ? 200 : 401,
    headers: { "cache-control": "private,no-store" },
  })
}
