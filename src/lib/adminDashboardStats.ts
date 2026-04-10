import type { Booking } from './bookings'
import type { Car } from '../data/cars'

export function bookingStatusChartData(bookings: Booking[]) {
  let pending = 0
  let confirmed = 0
  let cancelled = 0
  for (const b of bookings) {
    if (b.status === 'pending') pending += 1
    else if (b.status === 'confirmed') confirmed += 1
    else cancelled += 1
  }
  return [
    { name: 'Confirmed', value: confirmed, fill: '#059669' },
    { name: 'Pending', value: pending, fill: '#d97706' },
    { name: 'Cancelled', value: cancelled, fill: '#71717b' },
  ]
}

export function paymentStatusChartData(bookings: Booking[]) {
  let paid = 0
  let unpaid = 0
  for (const b of bookings) {
    if (b.paymentStatus === 'paid') paid += 1
    else unpaid += 1
  }
  return [
    { name: 'Paid', value: paid, fill: '#059669' },
    { name: 'Unpaid', value: unpaid, fill: '#b45309' },
  ]
}

function monthKeyFromISO(iso: string): string | null {
  if (!iso || iso.length < 7) return null
  return iso.slice(0, 7)
}

/** Last `n` calendar months ending in the current month (YYYY-MM). */
export function lastNLocalMonthKeys(n: number): string[] {
  const out: string[] = []
  const now = new Date()
  for (let i = n - 1; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    out.push(`${y}-${m}`)
  }
  return out
}

function formatMonthLabel(ym: string): string {
  const [yStr, mStr] = ym.split('-')
  const y = Number(yStr)
  const m = Number(mStr)
  if (!Number.isFinite(y) || !Number.isFinite(m)) return ym
  return new Date(y, m - 1, 1).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })
}

export type MonthlyTrendRow = {
  month: string
  label: string
  bookings: number
  revenue: number
}

export function monthlyBookingsAndRevenue(
  bookings: Booking[],
  monthKeys: string[],
): MonthlyTrendRow[] {
  const bookingCounts = new Map<string, number>()
  const revenueByMonth = new Map<string, number>()
  for (const b of bookings) {
    const key = monthKeyFromISO(b.createdAt)
    if (!key) continue
    bookingCounts.set(key, (bookingCounts.get(key) ?? 0) + 1)
    if (b.status === 'confirmed') {
      revenueByMonth.set(key, (revenueByMonth.get(key) ?? 0) + b.total)
    }
  }
  return monthKeys.map((month) => ({
    month,
    label: formatMonthLabel(month),
    bookings: bookingCounts.get(month) ?? 0,
    revenue: revenueByMonth.get(month) ?? 0,
  }))
}

export type FleetCategoryRow = { name: string; count: number; fill: string }

const CATEGORY_FILLS = ['#7a5daa', '#8f73bf', '#a88fd0', '#c4aee0', '#654892', '#b87a9a']

export function fleetCategoryChartData(cars: Car[]): FleetCategoryRow[] {
  const map = new Map<string, number>()
  for (const c of cars) {
    const cat = c.category.trim() || 'Uncategorized'
    map.set(cat, (map.get(cat) ?? 0) + 1)
  }
  const entries = [...map.entries()].sort((a, b) => b[1] - a[1])
  return entries.map(([name, count], i) => ({
    name,
    count,
    fill: CATEGORY_FILLS[i % CATEGORY_FILLS.length]!,
  }))
}
