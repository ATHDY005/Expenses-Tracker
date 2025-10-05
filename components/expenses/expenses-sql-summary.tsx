"use client"

import useSWR from "swr"

type Summary = {
  byCategory: { category: string; total_cents: number }[]
  totalCents: number
}

const fetcher = (url: string) => fetch(url).then((r) => r.json())

function formatAmount(cents: number, currency = "USD") {
  return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(cents / 100)
}

export function ExpensesSqlSummary() {
  const { data, error } = useSWR<Summary>("/api/sql/expenses/summary", fetcher)

  if (error) return <div className="text-red-500">Failed to load summary</div>
  if (!data) return <div>Loading...</div>

  return (
    <div className="border rounded-md p-4 space-y-3">
      <div className="font-semibold">Summary</div>
      <ul className="space-y-1">
        {data.byCategory.map((row) => (
          <li key={row.category} className="flex justify-between">
            <span>{row.category}</span>
            <span className="font-medium">{formatAmount(row.total_cents)}</span>
          </li>
        ))}
      </ul>
      <div className="flex justify-between border-t pt-2 mt-2">
        <span>Total</span>
        <span className="font-semibold">{formatAmount(data.totalCents)}</span>
      </div>
    </div>
  )
}

export default ExpensesSqlSummary
