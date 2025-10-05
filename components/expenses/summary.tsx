"use client"

import useSWR from "swr"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { formatCents } from "@/lib/money"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export function Summary({ scope }: { scope: string | undefined }) {
  const key = `/api/expenses/summary?scope=${encodeURIComponent(scope || "")}`
  const { data, isLoading } = useSWR(key, fetcher)

  const rows = data?.data?.rows || []
  const totalCents = data?.data?.totalCents || 0

  return (
    <Card className="bg-card">
      <CardHeader>
        <CardTitle className="text-pretty">Summary {scope ? `(${scope})` : ""}</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div>Loading...</div>
        ) : rows.length ? (
          <div className="flex flex-col gap-2">
            {rows.map((r: any) => (
              <div key={r.category} className="flex items-center justify-between text-sm">
                <span className="font-medium">{r.category}</span>
                <span>{formatCents(r.amountCents)}</span>
              </div>
            ))}
            <div className="mt-2 pt-2 border-t border-border flex items-center justify-between font-semibold">
              <span>Total</span>
              <span>{formatCents(totalCents)}</span>
            </div>
          </div>
        ) : (
          <div className="text-sm">No data for this scope.</div>
        )}
      </CardContent>
    </Card>
  )
}
