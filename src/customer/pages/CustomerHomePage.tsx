import { Link } from 'react-router-dom'
import { PageHeader } from '../../components/PageHeader'
import { useAuth } from '../../auth/AuthContext'
import { BRAND_NAME } from '../../lib/branding'
import { listBookingsForCustomer } from '../../lib/bookings'
import { useCarsCatalog } from '../../hooks/useCarsCatalog'
import { ui } from '../../lib/ui'

const stepCard =
  'flex gap-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-sm ring-1 ring-slate-900/[0.04]'
const stepBadge =
  'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-600 text-sm font-bold text-white shadow-sm shadow-brand-600/20'

const guideSteps = [
  {
    n: '1',
    title: 'Browse vehicles',
    body: 'Open Browse cars to see what’s available. Each listing shows the daily rate in Philippine pesos (PHP), photos, and a short description.',
  },
  {
    n: '2',
    title: 'Pick your dates',
    body: 'Select a car, then choose start and end dates. Past dates are blocked; the end date must be at least the day after the start. Your total in PHP follows from the daily rate and number of days.',
  },
  {
    n: '3',
    title: 'Book and pay with GCash',
    body: 'Enter your GCash mobile number when you reserve. Under My bookings you can see trip status, payment status (updated by admin after verification), your GCash number on file, and payment history.',
  },
] as const

export function CustomerHomePage() {
  const { user } = useAuth()
  const cars = useCarsCatalog()
  const first = user?.name?.split(' ')[0]

  if (!user || user.role !== 'customer') return null

  const myBookings = listBookingsForCustomer(user.email)
  const bookingCount = myBookings.length
  const vehicleCount = cars.length

  return (
    <div className="pb-4">
      <PageHeader
        eyebrow={`${BRAND_NAME} customer`}
        title={first ? `Welcome back, ${first}` : 'Welcome'}
        description="You’re signed in to the customer area. Use the steps below as a quick guide, then jump into cars or bookings whenever you’re ready."
        actions={
          <>
            <Link to="/customer/cars" className={ui.btnPrimary}>
              Browse cars
            </Link>
            <Link to="/customer/bookings" className={ui.btnSecondary}>
              My bookings
            </Link>
          </>
        }
      />

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/90 bg-white px-4 py-4 shadow-sm ring-1 ring-slate-900/[0.04] sm:px-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Vehicles listed
          </p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-slate-900">{vehicleCount}</p>
          <p className="mt-1 text-xs text-slate-600">Available to book right now</p>
        </div>
        <div className="rounded-2xl border border-slate-200/90 bg-white px-4 py-4 shadow-sm ring-1 ring-slate-900/[0.04] sm:px-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Your bookings
          </p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-slate-900">{bookingCount}</p>
          <p className="mt-1 text-xs text-slate-600">
            {bookingCount === 0 ? 'Start with Browse cars' : 'View details under My bookings'}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200/90 bg-white px-4 py-4 shadow-sm ring-1 ring-slate-900/[0.04] sm:px-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Currency</p>
          <p className="mt-1 text-2xl font-semibold text-slate-900">PHP</p>
          <p className="mt-1 text-xs text-slate-600">All prices shown in Philippine pesos</p>
        </div>
      </div>

      <section className={ui.section}>
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          How renting works
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          Follow these three steps the first time you use the app—or anytime you want a reminder of
          the flow.
        </p>
        <ol className="mt-6 space-y-4">
          {guideSteps.map((step) => (
            <li key={step.n} className={stepCard}>
              <span className={stepBadge} aria-hidden>
                {step.n}
              </span>
              <div className="min-w-0">
                <h3 className="font-semibold text-slate-900">{step.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-slate-600">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className={ui.section}>
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          Quick links
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Link
            to="/customer/cars"
            className="group relative overflow-hidden rounded-2xl border border-brand-200/80 bg-gradient-to-br from-brand-600 to-brand-700 p-6 text-white shadow-lg shadow-brand-900/15 ring-1 ring-white/10 transition hover:from-brand-500 hover:to-brand-600"
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-white/80">
              Start here
            </p>
            <p className="mt-2 text-xl font-semibold tracking-tight">Browse cars</p>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-white/90">
              Compare vehicles, check PHP daily rates, and place a booking with your dates.
            </p>
            <p className="mt-4 text-sm font-semibold text-white group-hover:underline">
              Go to catalog →
            </p>
          </Link>
          <Link
            to="/customer/bookings"
            className="group rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm ring-1 ring-slate-900/[0.04] transition hover:border-brand-200 hover:shadow-md"
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Your trips
            </p>
            <p className="mt-2 text-xl font-semibold tracking-tight text-slate-900">My bookings</p>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-600">
              See confirmation status, rental dates, and totals. Use Refresh if a new booking does
              not appear immediately.
            </p>
            <p className="mt-4 text-sm font-semibold text-brand-600 group-hover:text-brand-700">
              Open bookings →
            </p>
          </Link>
        </div>
      </section>

      <aside
        className={`${ui.section} rounded-2xl border border-amber-200/80 bg-amber-50/80 px-5 py-4 ring-1 ring-amber-900/5`}
      >
        <h2 className="text-sm font-semibold text-amber-950">About this demo</h2>
        <ul className="mt-3 list-inside list-disc space-y-2 text-sm leading-relaxed text-amber-950/85">
          <li>
            Bookings and preferences are stored in this browser only—they are not sent to a server.
          </li>
          <li>
            Clearing site data or using another device will not show the same history; that’s
            expected for a local demo.
          </li>
          <li>
            Use the sidebar (or the menu on small screens) to move between Home, Browse cars, and
            My bookings anytime.
          </li>
        </ul>
      </aside>
    </div>
  )
}
