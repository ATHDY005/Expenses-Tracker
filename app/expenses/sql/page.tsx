import { Suspense } from "react"
import { ExpensesSqlForm } from "@/components/expenses/expenses-sql-form"
import { ExpensesSqlList } from "@/components/expenses/expenses-sql-list"
import { ExpensesSqlSummary } from "@/components/expenses/expenses-sql-summary"

export default function ExpensesSqlPage() {
  return (
    <main className="max-w-3xl mx-auto p-6 space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-pretty">Expenses (Neon DB)</h1>
        <p className="text-sm opacity-80">Simple, free Postgres-backed tracker using Neon.</p>
      </header>

      <ExpensesSqlForm />

      <section className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2">
          <Suspense fallback={<div>Loading expenses...</div>}>
            <ExpensesSqlList />
          </Suspense>
        </div>
        <div>
          <Suspense fallback={<div>Loading summary...</div>}>
            <ExpensesSqlSummary />
          </Suspense>
        </div>
      </section>
    </main>
  )
}
