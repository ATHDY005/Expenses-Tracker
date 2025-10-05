import { NextResponse } from "next/server"
import { store } from "@/lib/expenses-store"
import type { ScopeParam } from "@/types/expense"

// GET /api/expenses/summary?scope=YYYY-MM|all
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const scope: ScopeParam = (searchParams.get("scope") as any) ?? undefined
  const result = store.summary(scope)
  return NextResponse.json({ data: result })
}
