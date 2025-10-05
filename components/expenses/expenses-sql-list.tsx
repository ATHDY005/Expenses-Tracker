"use client"

import useSWR from "swr"
import useSWRMutation from "swr/mutation"
import { Button } from "@/components/ui/button"

type Expense = {
  id: string
  title: string
  amount_cents: number
  currency: string
  category: string
  notes?: string | null
  occurred_on: string
}

const fetcher = (url: string) => fetch(url).then((r) => r.json())

async function deleteExpense(url: string) {
  const res = await fetch(url, { method: "DELETE" })
  if (!res.ok) throw new Error("Failed to delete")
  return res.json()
}

function formatAmount(cents: number, currency = "USD") {
  return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(cents / 100)
}

export function ExpensesSqlList() {
  const { data, error, mutate } = useSWR<Expense[]>("/api/sql/expenses", fetcher)

  // simple event-based revalidation when the form adds an item
  if (typeof window !== "undefined") {
    window.addEventListener("revalidate-expenses", () => mutate(), { once: true })
  }

  const { trigger: remove, isMutating } = useSWRMutation(
    "/api/sql/expenses",
    async (key, { arg }: { arg: string }) => {
      return deleteExpense(`/api/sql/expenses/${arg}`)
    },
    { onSuccess: () => mutate() },
  )

  if (error) return <div className="text-red-500">Failed to load expenses</div>
  if (!data) return <div>Loading...</div>
  if (!data.length) return <div>No expenses yet.</div>

  return (
    <ul className="divide-y">
      {data.map((e) => (
        <li key={e.id} className="py-3 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="font-medium">{e.title}</div>
            <div className="text-sm opacity-80">
              {e.category} • {e.occurred_on}
              {e.notes ? ` • ${e.notes}` : ""}
            </div>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className="font-medium">{formatAmount(e.amount_cents, e.currency)}</span>
            <Button variant="destructive" size="sm" disabled={isMutating} onClick={() => remove(e.id)}>
              Delete
            </Button>
          </div>
        </li>
      ))}
    </ul>
  )
}

export default ExpensesSqlList
