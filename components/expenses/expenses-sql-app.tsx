"use client"

import useSWR, { mutate } from "swr"
import ExpensesSqlForm from "./expenses-sql-form"
import ExpensesSqlList from "./expenses-sql-list"
import ExpensesSqlSummary from "./expenses-sql-summary"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

export default function ExpensesSqlApp() {
  const { data: expenses, isLoading } = useSWR("/api/sql/expenses", fetcher)

  const refresh = async () => {
    await Promise.all([mutate("/api/sql/expenses"), mutate("/api/sql/expenses/summary")])
  }

  return (
    <div className="flex flex-col gap-6">
      <ExpensesSqlForm onCreated={refresh} />
      <section>
        <h2 className="text-lg font-medium mb-2">Expenses</h2>
        <ExpensesSqlList expenses={expenses || []} loading={isLoading} onChanged={refresh} />
      </section>
      <section>
        <h2 className="text-lg font-medium mb-2">Summary</h2>
        <ExpensesSqlSummary />
      </section>
    </div>
  )
}
