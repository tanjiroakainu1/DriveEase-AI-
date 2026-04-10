import { useCallback, useState } from 'react'
import { PageHeader } from '../../components/PageHeader'
import { StatusBadge } from '../../components/StatusBadge'
import { getCarById } from '../../lib/cars'
import {
  listBookings,
  updateBookingPaymentStatus,
  updateBookingStatus,
} from '../../lib/bookings'
import type { BookingStatus } from '../../lib/bookings'
import { useCarsCatalog } from '../../hooks/useCarsCatalog'
import { formatPhp } from '../../lib/currency'
import { ui } from '../../lib/ui'

function formatGcashDisplay(num: string | undefined) {
  if (!num || num.length !== 11) return num ?? '—'
  return `${num.slice(0, 4)} ${num.slice(4, 7)} ${num.slice(7)}`
}

export function AdminBookingsPage() {
  useCarsCatalog()
  const [rows, setRows] = useState(listBookings)

  const refresh = useCallback(() => setRows(listBookings()), [])

  function setBookingStatus(id: string, status: BookingStatus) {
    updateBookingStatus(id, status)
    refresh()
  }

  function setPayment(id: string, paid: boolean) {
    updateBookingPaymentStatus(id, paid ? 'paid' : 'unpaid')
    refresh()
  }

  return (
    <div>
      <PageHeader
        eyebrow="Operations"
        title="Bookings"
        description="Reservations, GCash details, payment status, and history for this browser."
      />

      <div className={ui.section}>
        <div className={ui.tableWrap}>
          <table className={ui.table}>
            <thead className={ui.tableHead}>
              <tr>
                <th className={ui.tableTh}>Customer</th>
                <th className={ui.tableTh}>Vehicle</th>
                <th className={ui.tableTh}>Dates</th>
                <th className={ui.tableTh}>Total (PHP)</th>
                <th className={ui.tableTh}>Trip status</th>
                <th className={ui.tableTh}>Payment</th>
                <th className={ui.tableTh}>GCash #</th>
                <th className={ui.tableTh}>Pay status</th>
                <th className={ui.tableTh}>History</th>
                <th className={ui.tableTh}>Actions</th>
              </tr>
            </thead>
            <tbody className={ui.tableBody}>
              {rows.length === 0 ? (
                <tr>
                  <td colSpan={10} className={ui.tableEmpty}>
                    No bookings yet.
                  </td>
                </tr>
              ) : (
                rows.map((b) => {
                  const car = getCarById(b.carId)
                  const label = car ? `${car.make} ${car.model}` : b.carId
                  const canPay = b.status !== 'cancelled'
                  return (
                    <tr key={b.id} className="align-top transition hover:bg-slate-50/80">
                      <td className={ui.tableTd}>
                        <div className="font-medium text-slate-900">{b.customerName}</div>
                        <div className="text-xs text-slate-500">{b.customerEmail}</div>
                      </td>
                      <td className={`${ui.tableTd} text-slate-700`}>{label}</td>
                      <td className={`${ui.tableTd} text-slate-600`}>
                        {b.startDate} → {b.endDate}
                      </td>
                      <td className={`${ui.tableTd} font-medium tabular-nums text-slate-900`}>
                        {formatPhp(b.total)}
                      </td>
                      <td className={ui.tableTd}>
                        <StatusBadge status={b.status} />
                      </td>
                      <td className={`${ui.tableTd} text-slate-700`}>
                        {b.paymentMethod === 'gcash' ? 'GCash' : '—'}
                      </td>
                      <td className={`${ui.tableTd} font-mono text-xs tabular-nums text-slate-700`}>
                        {formatGcashDisplay(b.gcashNumber)}
                      </td>
                      <td className={ui.tableTd}>
                        <StatusBadge status={b.paymentStatus} />
                      </td>
                      <td className={`${ui.tableTd} max-w-[200px]`}>
                        {b.paymentHistory.length === 0 ? (
                          <span className="text-xs text-slate-400">—</span>
                        ) : (
                          <ul className="max-h-28 space-y-1 overflow-y-auto text-xs text-slate-600">
                            {[...b.paymentHistory]
                              .slice()
                              .reverse()
                              .map((h, i) => (
                                <li key={`${h.at}-${i}`} className="leading-snug">
                                  {new Date(h.at).toLocaleString(undefined, {
                                    month: 'short',
                                    day: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })}
                                  : {h.from}→{h.to} ({h.actor})
                                </li>
                              ))}
                          </ul>
                        )}
                      </td>
                      <td className={`${ui.tableTd} w-[9.5rem]`}>
                        <div className="flex flex-col gap-2">
                          {canPay ? (
                            <div className="flex flex-col gap-1.5">
                              <button
                                type="button"
                                disabled={b.paymentStatus === 'paid'}
                                onClick={() => setPayment(b.id, true)}
                                className={ui.tableActionPaid}
                              >
                                <svg
                                  className="h-3.5 w-3.5 shrink-0 opacity-95"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  stroke="currentColor"
                                  strokeWidth={2.25}
                                  aria-hidden
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M5 13l4 4L19 7"
                                  />
                                </svg>
                                Mark paid
                              </button>
                              <button
                                type="button"
                                disabled={b.paymentStatus === 'unpaid'}
                                onClick={() => setPayment(b.id, false)}
                                className={ui.tableActionUnpaid}
                              >
                                <svg
                                  className="h-3.5 w-3.5 shrink-0"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  stroke="currentColor"
                                  strokeWidth={2}
                                  aria-hidden
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                                  />
                                </svg>
                                Mark unpaid
                              </button>
                            </div>
                          ) : null}
                          {canPay && b.status !== 'cancelled' ? (
                            <div
                              className="h-px w-full shrink-0 bg-gradient-to-r from-transparent via-slate-200 to-transparent"
                              role="presentation"
                            />
                          ) : null}
                          {b.status !== 'cancelled' ? (
                            <button
                              type="button"
                              onClick={() => setBookingStatus(b.id, 'cancelled')}
                              className={ui.tableActionCancel}
                            >
                              <svg
                                className="h-3.5 w-3.5 shrink-0"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={2}
                                aria-hidden
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  d="M6 18L18 6M6 6l12 12"
                                />
                              </svg>
                              Cancel trip
                            </button>
                          ) : (
                            <span className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-center text-xs font-medium text-slate-500">
                              Trip cancelled
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
