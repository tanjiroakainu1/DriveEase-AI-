import { useState } from 'react'
import { PageHeader } from '../../components/PageHeader'
import { createBooking } from '../../lib/bookings'
import { useAuth } from '../../auth/AuthContext'
import { useCarsCatalog } from '../../hooks/useCarsCatalog'
import { addDaysToLocalISODate, localDateISO } from '../../lib/dates'
import { formatPhp } from '../../lib/currency'
import { ui } from '../../lib/ui'

export function CustomerCarsPage() {
  const { user } = useAuth()
  const cars = useCarsCatalog()
  const [pickedCarId, setPickedCarId] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [gcashNumber, setGcashNumber] = useState('')
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)

  const today = localDateISO()
  const startMin = today
  const endMin = startDate
    ? addDaysToLocalISODate(startDate, 1)
    : addDaysToLocalISODate(today, 1)

  const activeCarId =
    cars.length === 0
      ? ''
      : cars.some((c) => c.id === pickedCarId)
        ? pickedCarId
        : cars[0].id

  if (!user || user.role !== 'customer') return null

  const customer = user
  const selected = cars.find((c) => c.id === activeCarId)

  function onStartChange(value: string) {
    setStartDate(value)
    const earliestEnd = value ? addDaysToLocalISODate(value, 1) : ''
    if (endDate && earliestEnd && endDate < earliestEnd) {
      setEndDate('')
    }
  }

  function handleBook(e: React.FormEvent) {
    e.preventDefault()
    setMessage(null)
    const result = createBooking({
      carId: activeCarId,
      customerEmail: customer.email,
      customerName: customer.name,
      startDate,
      endDate,
      gcashNumber,
    })
    if (!result.ok) {
      setMessage({ type: 'err', text: result.message })
      return
    }
    setMessage({ type: 'ok', text: 'Booking confirmed. Pay via GCash; track payment under My bookings.' })
    setStartDate('')
    setEndDate('')
    setGcashNumber('')
  }

  if (cars.length === 0) {
    return (
      <div>
        <PageHeader
          eyebrow="Rentals"
          title="Browse cars"
          description="Choose a vehicle and your rental period. All rates are in Philippine pesos (PHP)."
        />
        <p className={`${ui.emptyState} ${ui.section}`}>
          No vehicles are available right now. Please check back later.
        </p>
      </div>
    )
  }

  return (
    <div>
      <PageHeader
        eyebrow="Rentals"
        title="Browse cars"
        description="Choose a vehicle and your rental period. All rates are in Philippine pesos (PHP). Dates cannot be in the past; your trip must end at least the day after it starts."
      />

      {message ? (
        <p
          role="status"
          className={`mt-6 ${message.type === 'ok' ? ui.alertSuccess : ui.alertError}`}
        >
          {message.text}
        </p>
      ) : null}

      <div className={`grid gap-8 lg:grid-cols-2 ${ui.section}`}>
        <ul className="space-y-4">
          {cars.map((car) => (
            <li key={car.id}>
              <button
                type="button"
                onClick={() => setPickedCarId(car.id)}
                className={`flex w-full overflow-hidden rounded-2xl border text-left shadow-sm ring-1 ring-slate-900/[0.04] transition ${
                  activeCarId === car.id
                    ? 'border-brand-500 bg-white ring-2 ring-brand-500/20'
                    : 'border-slate-200/90 bg-white hover:border-slate-300 hover:shadow-md'
                }`}
              >
                <div className="h-28 w-32 shrink-0 bg-slate-100">
                  <img src={car.image} alt="" className="h-full w-full object-cover" />
                </div>
                <div className="flex min-w-0 flex-1 flex-col justify-center p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-brand-600">
                    {car.category}
                  </p>
                  <p className="font-semibold text-slate-900">
                    {car.make} {car.model}
                  </p>
                  <p className="text-sm text-slate-500">
                    {formatPhp(car.dailyRate)} / day · {car.year}
                  </p>
                  {car.description ? (
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600">
                      {car.description}
                    </p>
                  ) : null}
                </div>
              </button>
            </li>
          ))}
        </ul>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm ring-1 ring-slate-900/[0.04]">
          <h2 className="text-lg font-semibold tracking-tight text-slate-900">Reserve</h2>
          {selected ? (
            <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50/80 p-4 text-sm text-slate-600">
              <p className="font-semibold text-slate-900">
                {selected.make} {selected.model}
              </p>
              <p className="mt-1 tabular-nums text-slate-700">
                {formatPhp(selected.dailyRate)} per day
              </p>
              {selected.description ? (
                <p className="mt-2 text-xs leading-relaxed text-slate-600">{selected.description}</p>
              ) : null}
            </div>
          ) : null}
          <form onSubmit={handleBook} className="mt-6 space-y-4">
            <p className="text-xs leading-relaxed text-slate-500">
              Start date must be today or later. End date must be the day after start or later—past
              dates are not allowed.
            </p>
            <div>
              <label htmlFor="start" className={ui.formLabel}>
                Start date
              </label>
              <input
                id="start"
                type="date"
                value={startDate}
                min={startMin}
                onChange={(e) => onStartChange(e.target.value)}
                required
                className={ui.formInput}
              />
            </div>
            <div>
              <label htmlFor="end" className={ui.formLabel}>
                End date
              </label>
              <input
                id="end"
                type="date"
                value={endDate}
                min={endMin}
                onChange={(e) => setEndDate(e.target.value)}
                required
                className={ui.formInput}
              />
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/90 p-4">
              <p className={ui.formLabel}>Payment</p>
              <p className="mt-1 text-sm text-slate-600">
                GCash only. Enter the mobile number linked to your GCash wallet.
              </p>
              <div className="mt-3">
                <label htmlFor="gcash" className={ui.formLabel}>
                  GCash mobile number
                </label>
                <input
                  id="gcash"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel"
                  placeholder="09533852421"
                  value={gcashNumber}
                  onChange={(e) => setGcashNumber(e.target.value)}
                  required
                  className={ui.formInput}
                />
                <p className="mt-1.5 text-xs text-slate-500">11 digits, starting with 09.</p>
              </div>
            </div>

            <button type="submit" className={ui.btnPrimaryBlock}>
              Confirm booking
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
