import { NextResponse } from "next/server"
import { getSql } from "@/lib/db"

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  try {
    const sql = getSql()
    const id = params.id
    const res = await sql<{ count: string }[]>`
      WITH del AS (
        DELETE FROM expenses WHERE id = ${id}::bigint RETURNING 1
      )
      SELECT COUNT(*)::text as count FROM del
    `
    const deleted = Number.parseInt(res[0]?.count ?? "0", 10)
    if (!deleted) {
      return NextResponse.json({ error: "Not found" }, { status: 404 })
    }
    return NextResponse.json({ ok: true })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Failed to delete" }, { status: 500 })
  }
}
