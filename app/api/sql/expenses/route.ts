import { NextResponse } from "next/server"
import { getSql } from "@/lib/db"

export async function GET() {
  try {
    const sql = getSql()
    const rows = await sql<
      {
        id: string
        title: string
        amount_cents: number
        currency: string
        category: string
        notes: string | null
        occurred_on: string
        created_at: string
      }[]
    >`
      SELECT id::text, title, amount_cents, currency, category, notes, occurred_on::text, created_at::text
      FROM expenses
      ORDER BY occurred_on DESC, id DESC
    `
    return NextResponse.json(rows)
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Failed to fetch expenses" }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { title, amount, currency = "USD", category, notes = "", date } = body || {}

    if (!title || typeof amount !== "number" || !category) {
      return NextResponse.json({ error: "title, amount (number), and category are required" }, { status: 400 })
    }

    const occurredOn = date ? new Date(date) : new Date()
    const amountCents = Math.round(amount * 100)

    const sql = getSql()
    const rows = await sql<
      {
        id: string
        title: string
        amount_cents: number
        currency: string
        category: string
        notes: string | null
        occurred_on: string
        created_at: string
      }[]
    >`
      INSERT INTO expenses (title, amount_cents, currency, category, notes, occurred_on)
      VALUES (${title}, ${amountCents}, ${currency}, ${category}, ${notes}, ${occurredOn.toISOString().slice(0, 10)})
      RETURNING id::text, title, amount_cents, currency, category, notes, occurred_on::text, created_at::text
    `
    return NextResponse.json(rows[0], { status: 201 })
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Failed to create expense" }, { status: 500 })
  }
}
