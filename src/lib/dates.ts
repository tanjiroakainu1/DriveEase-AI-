/** `YYYY-MM-DD` for the given local calendar day (for `<input type="date" />` and comparisons). */
export function localDateISO(d = new Date()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/** Add calendar days to a `YYYY-MM-DD` string (local date arithmetic). */
export function addDaysToLocalISODate(iso: string, deltaDays: number): string {
  const [y, m, d] = iso.split('-').map(Number)
  if (!y || !m || !d) return iso
  const date = new Date(y, m - 1, d)
  date.setDate(date.getDate() + deltaDays)
  return localDateISO(date)
}
