import { NextResponse } from "next/server"
import { store } from "@/lib/expenses-store"
import { toCents } from "@/lib/money"
import type { Expense } from "@/types/expense"

// GET /api/expenses?scope=YYYY-MM|all
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const scope = searchParams.get("scope") ?? undefined
  const data = store.list(scope || undefined)
  return NextResponse.json({ data })
}

// POST /api/expenses
// Body: { amount: string|number, category: string, note: string, dateISO?: string }
export async function POST(req: Request) {
  try {
    const body = await req.json()
    const category = String(body?.category ?? "").trim()
    const note = String(body?.note ?? "").trim()
    const dateISO = String(body?.dateISO || new Date().toISOString().slice(0, 10))
    const amountCents = toCents(body?.amount)

    if (!category) return NextResponse.json({ error: "Category required" }, { status: 400 })
    if (!note) return NextResponse.json({ error: "Note required" }, { status: 400 })
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateISO)) {
      return NextResponse.json({ error: "dateISO must be YYYY-MM-DD" }, { status: 400 })
    }

    const created: Expense = store.create({ amountCents, category, note, dateISO })
    return NextResponse.json({ data: created }, { status: 201 })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? "Invalid request" }, { status: 400 })
  }
}
