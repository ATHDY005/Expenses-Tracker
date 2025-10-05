"use client"

import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

type Expense = {
  id: string
  date: string
  category: string
  amount: number
  note: string
}

type Props = {
  expenses: Expense[]
  onDelete: (id: string) => void
}

function formatAmount(n: number) {
  return n.toLocaleString(undefined, { style: "currency", currency: "USD" })
}

export default function LocalExpenseList({ expenses, onDelete }: Props) {
  if (expenses.length === 0) {
    return <p className="text-sm text-muted-foreground">No expenses yet. Add your first one above.</p>
  }
  return (
    <div className="w-full overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[80px]">Date</TableHead>
            <TableHead>Category</TableHead>
            <TableHead className="text-right">Amount</TableHead>
            <TableHead>Note</TableHead>
            <TableHead className="w-[90px]">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {expenses
            .slice()
            .sort((a, b) => a.date.localeCompare(b.date))
            .map((e) => (
              <TableRow key={e.id}>
                <TableCell>{e.date}</TableCell>
                <TableCell>{e.category}</TableCell>
                <TableCell className="text-right">{formatAmount(e.amount)}</TableCell>
                <TableCell className="max-w-[280px] truncate" title={e.note}>
                  {e.note}
                </TableCell>
                <TableCell>
                  <Button variant="destructive" size="sm" onClick={() => onDelete(e.id)}>
                    Delete
                  </Button>
                </TableCell>
              </TableRow>
            ))}
        </TableBody>
      </Table>
    </div>
  )
}
