"use client"

import type React from "react"

import { useState } from "react"
import useSWR, { mutate } from "swr"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export function ExpenseForm({ scope }: { scope: string | undefined }) {
  const [amount, setAmount] = useState("")
  const [category, setCategory] = useState("Food")
  const [note, setNote] = useState("")
  const [dateISO, setDateISO] = useState(() => new Date().toISOString().slice(0, 10))
  const [submitting, setSubmitting] = useState(false)

  // Preload SWR caches so UI updates quickly
  useSWR(`/api/expenses?scope=${encodeURIComponent(scope || "")}`, fetcher, { revalidateOnFocus: false })
  useSWR(`/api/expenses/summary?scope=${encodeURIComponent(scope || "")}`, fetcher, { revalidateOnFocus: false })

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    try {
      const res = await fetch("/api/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount, category, note, dateISO }),
      })
      if (!res.ok) {
        const j = await res.json().catch(() => ({}))
        throw new Error(j.error || "Failed to add expense")
      }
      // Refresh lists
      await Promise.all([
        mutate(`/api/expenses?scope=${encodeURIComponent(scope || "")}`),
        mutate(`/api/expenses/summary?scope=${encodeURIComponent(scope || "")}`),
      ])
      setAmount("")
      setNote("")
    } catch (err: any) {
      alert(err.message || "Error")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Card className="bg-card">
      <CardHeader>
        <CardTitle className="text-pretty">Add Expense</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="md:col-span-1">
            <Label htmlFor="amount">Amount (USD)</Label>
            <Input
              id="amount"
              type="number"
              min="0"
              step="0.01"
              inputMode="decimal"
              placeholder="12.50"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>
          <div className="md:col-span-1">
            <Label>Category</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger aria-label="Category">
                <SelectValue placeholder="Select" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Food">Food</SelectItem>
                <SelectItem value="Transport">Transport</SelectItem>
                <SelectItem value="Groceries">Groceries</SelectItem>
                <SelectItem value="Utilities">Utilities</SelectItem>
                <SelectItem value="Entertainment">Entertainment</SelectItem>
                <SelectItem value="Other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="md:col-span-2">
            <Label htmlFor="note">Note</Label>
            <Input
              id="note"
              placeholder="Lunch with Sarah"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              required
            />
          </div>
          <div className="md:col-span-1">
            <Label htmlFor="date">Date</Label>
            <Input id="date" type="date" value={dateISO} onChange={(e) => setDateISO(e.target.value)} required />
          </div>
          <div className="md:col-span-5 flex justify-end">
            <Button type="submit" disabled={submitting}>
              {submitting ? "Adding..." : "Add Expense"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
