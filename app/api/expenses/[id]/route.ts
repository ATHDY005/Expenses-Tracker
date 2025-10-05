import { NextResponse } from "next/server"
import { store } from "@/lib/expenses-store"

type Params = { params: { id: string } }

export async function DELETE(_req: Request, { params }: Params) {
  const ok = store.remove(params.id)
  if (!ok) return NextResponse.json({ error: "Not found" }, { status: 404 })
  return NextResponse.json({ ok: true })
}
