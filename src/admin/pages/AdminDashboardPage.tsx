import { Link } from 'react-router-dom'
import { PageHeader } from '../../components/PageHeader'
import { readCustomers } from '../../auth/storage'
import { useBookingsList } from '../../hooks/useBookingsList'
import { useCarsCatalog } from '../../hooks/useCarsCatalog'
import { formatPhp } from '../../lib/currency'
import { ui } from '../../lib/ui'
import { AdminDashboardCharts } from '../components/AdminDashboardCharts'

export function AdminDashboardPage() {
  const cars = useCarsCatalog()
  const bookings = useBookingsList()
  const customerCount = readCustomers().length
  const revenue = bookings
    .filter((b) => b.status === 'confirmed')
    .reduce((sum, b) => sum + b.total, 0)

  const cards = [
    { label: 'Managed vehicles', value: String(cars.length), to: '/admin/cars' },
    {
      label: 'Registered customers',
      value: String(customerCount),
      to: '/admin/user-management',
    },
    { label: 'Total bookings', value: String(bookings.length), to: '/admin/bookings' },
    {
      label: 'Confirmed revenue (PHP, demo)',
      value: formatPhp(revenue),
      to: '/admin/bookings',
    },
  ]

  return (
    <div>
      <PageHeader
        eyebrow="Overview"
        title="Dashboard"
        description="Cars management, customers, and reservations for this browser session."
      />

      <ul className={`grid gap-4 sm:grid-cols-2 lg:grid-cols-4 ${ui.section}`}>
        {cards.map((c) => (
          <li key={c.label}>
            <Link to={c.to} className={ui.cardStat}>
              <p className="text-sm font-medium text-slate-500">{c.label}</p>
              <p className="mt-2 text-3xl font-semibold tabular-nums tracking-tight text-slate-900 group-hover:text-brand-700">
                {c.value}
              </p>
              <p className="mt-4 text-sm font-medium text-brand-600">View →</p>
            </Link>
          </li>
        ))}
      </ul>

      <section className={ui.section} aria-labelledby="admin-charts-heading">
        <h2 id="admin-charts-heading" className="text-sm font-semibold uppercase tracking-wider text-brand-600">
          Analytics
        </h2>
        <p className="mt-1 max-w-2xl text-sm text-zinc-600">
          Live charts from this browser&apos;s fleet and booking data (same source as the stats above).
        </p>
        <div className="mt-6">
          <AdminDashboardCharts bookings={bookings} cars={cars} />
        </div>
      </section>
    </div>
  )
}
