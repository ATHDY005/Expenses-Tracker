import { NextResponse } from "next/server"
import { getSql } from "@/lib/db"

export async function GET() {
  try {
    const sql = getSql()
    const byCategory = await sql<{ category: string; total_cents: number }[]>`
      SELECT category, SUM(amount_cents)::int AS total_cents
      FROM expenses
      GROUP BY category
      ORDER BY category ASC
    `
    const totalCents = byCategory.reduce((sum, r) => sum + (r.total_cents || 0), 0)
    return NextResponse.json({ byCategory, totalCents })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Failed to summarize" }, { status: 500 })
  }
}
