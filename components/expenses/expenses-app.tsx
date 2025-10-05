"use client"

import { useState } from "react"
import { ExpenseForm } from "./expense-form"
import { ExpenseList } from "./expense-list"
import { Summary } from "./summary"
import { Card, CardContent } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

type Mode = "current" | "all" | "custom"

function currentYearMonth() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`
}

export function ExpensesApp() {
  const [mode, setMode] = useState<Mode>("current")
  const [customYM, setCustomYM] = useState<string>(currentYearMonth())

  const scope = mode === "current" ? undefined : mode === "all" ? "all" : customYM

  return (
    <div className="container mx-auto max-w-5xl p-6 flex flex-col gap-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl md:text-3xl font-semibold text-pretty">Expense Tracker</h1>
        <Card className="bg-card">
          <CardContent className="p-3">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 items-end">
              <div className="col-span-1">
                <Label>Scope</Label>
                <Select value={mode} onValueChange={(v: Mode) => setMode(v)}>
                  <SelectTrigger aria-label="Scope">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="current">Current Month</SelectItem>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="custom">Custom Month</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="col-span-1 md:col-span-2">
                <Label htmlFor="month" className={mode === "custom" ? "" : "sr-only"}>
                  Month
                </Label>
                <Input
                  id="month"
                  type="month"
                  value={customYM}
                  onChange={(e) => setCustomYM(e.target.value)}
                  disabled={mode !== "custom"}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </header>

      <ExpenseForm scope={scope} />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2">
          <ExpenseList scope={scope} />
        </div>
        <div className="md:col-span-1">
          <Summary scope={scope} />
        </div>
      </div>
      <footer className="text-xs text-muted-foreground">
        Data is saved to a local JSON file at {"data/expenses.json"} when running locally. In hosted previews it may
        reset on restart. For cloud persistence, add a DB integration later (Neon or Supabase).
      </footer>
    </div>
  )
}
