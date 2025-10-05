// Helpers for currency formatting and parsing

export function toCents(amount: string | number): number {
  const n = typeof amount === "string" ? Number.parseFloat(amount) : amount
  if (Number.isNaN(n)) throw new Error("Invalid amount")
  return Math.round(n * 100)
}

export function formatCents(amountCents: number): string {
  const sign = amountCents < 0 ? "-" : ""
  const abs = Math.abs(amountCents)
  const dollars = Math.floor(abs / 100)
  const cents = abs % 100
  return `${sign}$${dollars.toLocaleString()}.${cents < 10 ? "0" + cents : String(cents)}`
}
