// Basic types for the expense app

export type Expense = {
  id: string
  dateISO: string // YYYY-MM-DD
  category: string
  note: string
  amountCents: number // store as integer cents to avoid float errors
}

export type SummaryRow = {
  category: string
  amountCents: number
}

export type ScopeParam = "all" | string | undefined // YYYY-MM, "all", or undefined
