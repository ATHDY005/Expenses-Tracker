"use client"

import { useEffect, useMemo, useState } from "react"
import LocalExpenseForm from "./local-expense-form"
import LocalExpenseList from "./local-expense-list"
import LocalSummary from "./local-summary"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"

type Expense = {
  id: string
  date: string // YYYY-MM-DD
  category: string
  amount: number // stored as number in currency units
  note: string
}

const STORAGE_KEY = "expenses-v1"

function readFromStorage(): Expense[] {
  if (typeof window === "undefined") return []
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
  } catch {
    return []
  }
}

function writeToStorage(expenses: Expense[]) {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses))
  } catch {
    // ignore write errors (e.g., quota)
  }
}

export default function LocalExpensesApp() {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [loaded, setLoaded] = useState(false)

  // Load once from localStorage
  useEffect(() => {
    const initial = readFromStorage()
    setExpenses(initial)
    setLoaded(true)
  }, [])

  // Persist on change
  useEffect(() => {
    if (!loaded) return
    writeToStorage(expenses)
  }, [expenses, loaded])

  const addExpense = (e: Omit<Expense, "id">) => {
    const id = crypto.randomUUID()
    const next = [...expenses, { id, ...e }]
    setExpenses(next)
  }

  const deleteExpense = (id: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id))
  }

  const summary = useMemo(() => {
    const byCategory = new Map<string, number>()
    let total = 0
    for (const e of expenses) {
      const prev = byCategory.get(e.category) ?? 0
      byCategory.set(e.category, prev + e.amount)
      total += e.amount
    }
    return { byCategory, total }
  }, [expenses])

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-balance">Expense Tracker — Local Mode</CardTitle>
          <CardDescription>
            Data is stored only in this browser (free and no setup). Clearing site data or switching browsers will
            remove it.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <LocalExpenseForm onAdd={addExpense} />
          <Separator />
          <LocalSummary summary={summary} />
          <Separator />
          <LocalExpenseList expenses={expenses} onDelete={deleteExpense} />
        </CardContent>
      </Card>
    </div>
  )
}
