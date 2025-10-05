"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

type Props = {
  onAdd: (e: { date: string; category: string; amount: number; note: string }) => void
}

function today() {
  const d = new Date()
  const m = String(d.getMonth() + 1).padStart(2, "0")
  const day = String(d.getDate()).padStart(2, "0")
  return `${d.getFullYear()}-${m}-${day}`
}

export default function LocalExpenseForm({ onAdd }: Props) {
  const [date, setDate] = useState(today())
  const [category, setCategory] = useState("General")
  const [amount, setAmount] = useState("")
  const [note, setNote] = useState("")
  const [error, setError] = useState<string | null>(null)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    const parsed = Number(amount)
    if (!isFinite(parsed) || parsed <= 0) {
      setError("Enter a valid amount greater than 0")
      return
    }
    if (!date.match(/^\d{4}-\d{2}-\d{2}$/)) {
      setError("Use date format YYYY-MM-DD")
      return
    }
    if (!category.trim()) {
      setError("Pick a category")
      return
    }
    onAdd({ date, category, amount: Math.round(parsed * 100) / 100, note: note.trim() })
    setAmount("")
    setNote("")
  }

  return (
    <form onSubmit={submit} className="grid gap-4">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="grid gap-2">
          <Label htmlFor="date">Date</Label>
          <Input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        </div>

        <div className="grid gap-2">
          <Label>Category</Label>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger>
              <SelectValue placeholder="Select category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="General">General</SelectItem>
              <SelectItem value="Food">Food</SelectItem>
              <SelectItem value="Transport">Transport</SelectItem>
              <SelectItem value="Groceries">Groceries</SelectItem>
              <SelectItem value="Shopping">Shopping</SelectItem>
              <SelectItem value="Bills">Bills</SelectItem>
              <SelectItem value="Health">Health</SelectItem>
              <SelectItem value="Other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="amount">Amount</Label>
          <Input
            id="amount"
            inputMode="decimal"
            placeholder="e.g. 12.50"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
        </div>

        <div className="grid gap-2 md:col-span-1 md:place-self-end">
          <Label className="sr-only">Add</Label>
          <Button type="submit" className="w-full">
            Add
          </Button>
        </div>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="note">Note</Label>
        <Input id="note" placeholder="Optional note" value={note} onChange={(e) => setNote(e.target.value)} />
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}
    </form>
  )
}
