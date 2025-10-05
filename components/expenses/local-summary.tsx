"use client"

type Props = {
  summary: { byCategory: Map<string, number>; total: number }
}

function formatAmount(n: number) {
  return n.toLocaleString(undefined, { style: "currency", currency: "USD" })
}

export default function LocalSummary({ summary }: Props) {
  const items = Array.from(summary.byCategory.entries()).sort((a, b) => a[0].localeCompare(b[0]))
  return (
    <div className="grid gap-2">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Summary</h3>
        <div className="text-right">
          <div className="text-sm text-muted-foreground">Total</div>
          <div className="font-medium">{formatAmount(summary.total)}</div>
        </div>
      </div>
      <ul className="grid gap-1">
        {items.map(([cat, amt]) => (
          <li key={cat} className="flex items-center justify-between">
            <span className="text-sm">{cat}</span>
            <span className="text-sm font-medium">{formatAmount(amt)}</span>
          </li>
        ))}
        {items.length === 0 && <li className="text-sm text-muted-foreground">Nothing to summarize yet.</li>}
      </ul>
    </div>
  )
}
