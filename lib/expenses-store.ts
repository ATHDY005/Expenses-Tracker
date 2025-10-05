// Simple in-memory server-side store with local JSON file persistence.

import { randomUUID } from "crypto"
import type { Expense, SummaryRow, ScopeParam } from "@/types/expense"
import path from "path"
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "fs"

// determine a local data file under the project
const DATA_DIR = path.join(process.cwd(), "data")
const DATA_FILE = path.join(DATA_DIR, "expenses.json")

const expenses: Expense[] = []

// Try to load existing data on server start
try {
  if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true })
  if (existsSync(DATA_FILE)) {
    const raw = readFileSync(DATA_FILE, "utf8")
    const arr = JSON.parse(raw)
    if (Array.isArray(arr)) {
      // replace in-place to keep the same array reference (if any)
      ;(expenses as Expense[]).splice(0, (expenses as Expense[]).length, ...arr)
    }
  } else {
    writeFileSync(DATA_FILE, "[]", "utf8")
  }
} catch (e) {
  console.log("[v0] File-backed store unavailable:", (e as any)?.message)
}

function nowYearMonth() {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, "0")
  return `${y}-${m}`
}

function matchesScope(e: Expense, scope: ScopeParam) {
  if (!scope) return e.dateISO.startsWith(nowYearMonth())
  if (scope === "all") return true
  // scope is YYYY-MM
  return e.dateISO.startsWith(scope)
}

function persist() {
  try {
    writeFileSync(DATA_FILE, JSON.stringify(expenses, null, 2), "utf8")
  } catch (e) {
    console.log("[v0] Failed to persist expenses:", (e as any)?.message)
  }
}

export const store = {
  list(scope?: ScopeParam): Expense[] {
    return expenses
      .filter((e) => matchesScope(e, scope))
      .sort((a, b) => (a.dateISO === b.dateISO ? a.id.localeCompare(b.id) : a.dateISO.localeCompare(b.dateISO)))
  },

  create(input: Omit<Expense, "id">): Expense {
    const id = randomUUID()
    const e: Expense = { id, ...input }
    expenses.push(e)
    persist()
    return e
  },

  remove(id: string): boolean {
    const idx = expenses.findIndex((e) => e.id === id)
    if (idx === -1) return false
    expenses.splice(idx, 1)
    persist()
    return true
  },

  summary(scope?: ScopeParam): { rows: SummaryRow[]; totalCents: number } {
    const map = new Map<string, number>()
    let total = 0
    for (const e of expenses) {
      if (!matchesScope(e, scope)) continue
      const cur = map.get(e.category) ?? 0
      map.set(e.category, cur + e.amountCents)
      total += e.amountCents
    }
    const rows = Array.from(map.entries())
      .map(([category, amountCents]) => ({ category, amountCents }))
      .sort((a, b) => a.category.localeCompare(b.category))
    return { rows, totalCents: total }
  },
}
