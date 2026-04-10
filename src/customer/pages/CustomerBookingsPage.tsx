import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import { PageHeader } from '../../components/PageHeader'
import { StatusBadge } from '../../components/StatusBadge'
import { getCarById } from '../../lib/cars'
import { listBookingsForCustomer } from '../../lib/bookings'
import { useAuth } from '../../auth/AuthContext'
import { useCarsCatalog } from '../../hooks/useCarsCatalog'
import { formatPhp } from '../../lib/currency'
import { ui } from '../../lib/ui'

function formatGcashDisplay(num: string | undefined) {
  if (!num || num.length !== 11) return num ?? '—'
  return `${num.slice(0, 4)} ${num.slice(4, 7)} ${num.slice(7)}`
}

export function CustomerBookingsPage() {
  const { user } = useAuth()
  useCarsCatalog()
  const [tick, setTick] = useState(0)

  const refresh = useCallback(() => setTick((t) => t + 1), [])

  if (!user || user.role !== 'customer') return null

  const rows = listBookingsForCustomer(user.email)

  return (
    <div>
      <PageHeader
        eyebrow="Trips"
        title="My bookings"
        description="Reservations on this device. Trip and payment status are set by operations; refresh to see the latest."
        actions={
          <button type="button" onClick={refresh} className={ui.linkBrand}>
            Refresh
          </button>
        }
      />

      <ul className={`space-y-4 ${ui.section}`} key={tick}>
        {rows.length === 0 ? (
          <li className={ui.emptyState}>
            No bookings yet.{' '}
            <Link to="/customer/cars" className={`${ui.linkBrand} text-base`}>
              Browse cars
            </Link>{' '}
            to make your first reservation.
          </li>
        ) : (
          rows.map((b) => {
            const car = getCarById(b.carId)
            const label = car ? `${car.make} ${car.model}` : b.carId
            return (
              <li
                key={b.id}
                className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm ring-1 ring-slate-900/[0.04] transition hover:shadow-md"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900">{label}</p>
                    <p className="mt-1 text-sm text-slate-600">
                      {b.startDate} → {b.endDate}
                    </p>
                    <p className="mt-2 text-xs text-slate-500">
                      Booked {new Date(b.createdAt).toLocaleString()}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <span className="text-xs font-medium text-slate-500">Trip</span>
                      <StatusBadge status={b.status} />
                      <span className="text-xs font-medium text-slate-500">Payment</span>
                      <StatusBadge status={b.paymentStatus} />
                    </div>
                    <dl className="mt-3 grid gap-1 text-sm text-slate-600 sm:grid-cols-[auto_1fr] sm:gap-x-4">
                      <dt className="text-slate-500">Method</dt>
                      <dd>{b.paymentMethod === 'gcash' ? 'GCash' : '—'}</dd>
                      <dt className="text-slate-500">GCash number</dt>
                      <dd className="font-mono tabular-nums">
                        {b.gcashNumber ? formatGcashDisplay(b.gcashNumber) : '—'}
                      </dd>
                    </dl>
                  </div>
                  <div className="flex shrink-0 flex-col items-stretch gap-2 sm:items-end">
                    <p className="text-lg font-semibold tabular-nums text-slate-900 sm:text-right">
                      {formatPhp(b.total)}
                    </p>
                    <p className="max-w-[14rem] text-right text-xs text-slate-500">
                      Payment updates are handled by admin after your GCash transfer is verified.
                    </p>
                  </div>
                </div>

                {b.paymentHistory.length > 0 ? (
                  <details className="mt-4 border-t border-slate-100 pt-4">
                    <summary className="cursor-pointer text-sm font-medium text-brand-600 hover:text-brand-700">
                      Payment history ({b.paymentHistory.length})
                    </summary>
                    <ol className="mt-3 space-y-2 text-sm text-slate-600">
                      {[...b.paymentHistory]
                        .slice()
                        .reverse()
                        .map((h, i) => (
                          <li
                            key={`${h.at}-${i}`}
                            className="rounded-lg bg-slate-50 px-3 py-2 text-xs leading-relaxed"
                          >
                            <span className="font-medium text-slate-800">
                              {h.from} → {h.to}
                            </span>
                            <span className="text-slate-500">
                              {' '}
                              · {h.actor === 'admin' ? 'Admin' : 'Record'} ·{' '}
                              {new Date(h.at).toLocaleString()}
                            </span>
                          </li>
                        ))}
                    </ol>
                  </details>
                ) : null}
              </li>
            )
          })
        )}
      </ul>
    </div>
  )
}
