"use client"

import useSWR, { mutate } from "swr"
import { formatCents } from "@/lib/money"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export function ExpenseList({ scope }: { scope: string | undefined }) {
  const key = `/api/expenses?scope=${encodeURIComponent(scope || "")}`
  const { data, isLoading } = useSWR(key, fetcher)

  async function onDelete(id: string) {
    const res = await fetch(`/api/expenses/${id}`, { method: "DELETE" })
    if (!res.ok) {
      const j = await res.json().catch(() => ({}))
      alert(j.error || "Failed to delete")
      return
    }
    await Promise.all([mutate(key), mutate(`/api/expenses/summary?scope=${encodeURIComponent(scope || "")}`)])
  }

  return (
    <Card className="bg-card">
      <CardHeader>
        <CardTitle className="text-pretty">Expenses</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left border-b border-border">
                <th className="py-2 pr-2">Date</th>
                <th className="py-2 pr-2">Category</th>
                <th className="py-2 pr-2">Amount</th>
                <th className="py-2 pr-2">Note</th>
                <th className="py-2 pr-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td className="py-3" colSpan={5}>
                    Loading...
                  </td>
                </tr>
              ) : data?.data?.length ? (
                data.data.map((e: any) => (
                  <tr key={e.id} className={cn("border-b border-border/50")}>
                    <td className="py-2 pr-2">{e.dateISO}</td>
                    <td className="py-2 pr-2">{e.category}</td>
                    <td className="py-2 pr-2">{formatCents(e.amountCents)}</td>
                    <td className="py-2 pr-2">{e.note}</td>
                    <td className="py-2 pr-2 text-right">
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => onDelete(e.id)}
                        aria-label={`Delete ${e.note}`}
                      >
                        Delete
                      </Button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="py-3" colSpan={5}>
                    No expenses found for this scope.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}
