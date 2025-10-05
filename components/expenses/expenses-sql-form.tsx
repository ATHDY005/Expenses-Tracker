"use client"

import type React from "react"

import { useState } from "react"
import useSWRMutation from "swr/mutation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

type CreatePayload = {
  title: string
  amount: number
  currency?: string
  category: string
  notes?: string
  date?: string
}

async function createExpense(url: string, { arg }: { arg: CreatePayload }) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(arg),
  })
  if (!res.ok) throw new Error("Failed to create expense")
  return res.json()
}

function ExpensesSqlForm() {
  const [title, setTitle] = useState("")
  const [amount, setAmount] = useState("")
  const [category, setCategory] = useState("General")
  const [notes, setNotes] = useState("")
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10))

  const { trigger, isMutating } = useSWRMutation("/api/sql/expenses", createExpense, {
    onSuccess: () => {
      setTitle("")
      setAmount("")
      setNotes("")
      // tell the list and summary to revalidate
      try {
        // Soft ping SWR caches
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        ;(window as any).dispatchEvent(new Event("revalidate-expenses"))
      } catch {}
    },
  })

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const amt = Number.parseFloat(amount)
    if (!title || isNaN(amt) || !category) return
    await trigger({ title, amount: amt, category, notes: notes || undefined, date })
  }

  return (
    <form onSubmit={onSubmit} className="grid grid-cols-1 md:grid-cols-6 gap-3 items-end">
      <div className="md:col-span-2">
        <Label htmlFor="title">Title</Label>
        <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Coffee" />
      </div>
      <div>
        <Label htmlFor="amount">Amount</Label>
        <Input
          id="amount"
          inputMode="decimal"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="3.50"
        />
      </div>
      <div>
        <Label>Category</Label>
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger>
            <SelectValue placeholder="Choose" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="General">General</SelectItem>
            <SelectItem value="Food">Food</SelectItem>
            <SelectItem value="Transport">Transport</SelectItem>
            <SelectItem value="Bills">Bills</SelectItem>
            <SelectItem value="Leisure">Leisure</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label htmlFor="date">Date</Label>
        <Input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      </div>
      <div className="md:col-span-2">
        <Label htmlFor="notes">Notes</Label>
        <Input id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="optional note" />
      </div>
      <div className="md:col-span-6">
        <Button type="submit" disabled={isMutating}>
          {isMutating ? "Adding..." : "Add Expense"}
        </Button>
      </div>
    </form>
  )
}

export default ExpensesSqlForm
export { ExpensesSqlForm }
