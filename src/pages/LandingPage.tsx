import { Link } from 'react-router-dom'
import { ADMIN_EMAIL, DEMO_CUSTOMER_EMAIL } from '../auth/constants'
import { useAuth } from '../auth/AuthContext'
import { AiAssistantFab } from '../components/AiAssistantFab'
import { BRAND_NAME } from '../lib/branding'
const features = [
  {
    title: 'Browse vehicles',
    body: 'See cars, daily rates, and descriptions before you book.',
  },
  {
    title: 'Book in minutes',
    body: 'Pick dates and confirm a reservation stored locally for this demo.',
  },
  {
    title: 'Admin tools',
    body: 'Cars management, user accounts, and bookings in one operations dashboard.',
  },
]

export function LandingPage() {
  const { user } = useAuth()

  return (
    <div className="relative min-h-[100dvh] overflow-hidden bg-gradient-to-b from-zinc-950 via-stone-900 to-zinc-950 text-zinc-50">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.55]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 18% 20%, rgba(167,139,200,0.28), transparent 44%), radial-gradient(circle at 82% 55%, rgba(240,184,208,0.16), transparent 40%), radial-gradient(ellipse at 50% 100%, rgba(120,113,108,0.25), transparent 50%)',
        }}
      />
      <header className="relative border-b border-white/[0.08]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5 font-semibold tracking-tight">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500 text-xs font-bold text-white shadow-lg shadow-brand-600/30">
              DE
            </span>
            {BRAND_NAME}
          </Link>
          <nav className="flex items-center gap-2 sm:gap-3">
            {user ? (
              <Link
                to={user.role === 'admin' ? '/admin' : '/customer'}
                className="rounded-lg bg-white/10 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/15"
              >
                Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-300 transition hover:text-white sm:px-4"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-brand-600/25 transition hover:bg-brand-600"
                >
                  Register
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="relative mx-auto max-w-6xl px-4 py-16 pb-28 sm:px-6 sm:py-24 sm:pb-32">
        <div className="max-w-2xl">
          <p className="text-sm font-medium uppercase tracking-widest text-brand-300">Car rental</p>
          <h1 className="mt-4 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
            Book the right car for your next trip
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-zinc-300">
            Customers can browse available cars, reserve dates, and manage bookings. Admins use cars
            management and separate tools for your operations team.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            {user ? (
              <Link
                to={user.role === 'admin' ? '/admin' : '/customer/cars'}
                className="inline-flex items-center justify-center rounded-xl bg-brand-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-600/25 transition hover:bg-brand-600"
              >
                {user.role === 'admin' ? 'Open admin' : 'Browse cars'}
              </Link>
            ) : (
              <>
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center rounded-xl bg-brand-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-600/25 transition hover:bg-brand-600"
                >
                  Create customer account
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center rounded-xl border border-white/20 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Sign in
                </Link>
              </>
            )}
          </div>
          <p className="mt-8 text-sm leading-relaxed text-zinc-500">
            On{' '}
            <Link to="/login" className="font-medium text-brand-300 hover:text-brand-200">
              Sign in
            </Link>
            , use             <strong className="font-medium text-zinc-400">Quick sign-in</strong> for admin (
            <span className="font-mono text-zinc-400">{ADMIN_EMAIL}</span>) or demo customer (
            <span className="font-mono text-zinc-400">{DEMO_CUSTOMER_EMAIL}</span>) in one click.
          </p>
        </div>

        <ul className="mt-20 grid gap-4 sm:grid-cols-3">
          {features.map((f) => (
            <li
              key={f.title}
              className="rounded-2xl border border-white/[0.1] bg-white/[0.06] p-5 shadow-lg shadow-black/25 backdrop-blur-sm transition hover:border-brand-300/25 hover:bg-white/[0.09]"
            >
              <p className="font-semibold text-white">{f.title}</p>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">{f.body}</p>
            </li>
          ))}
        </ul>
      </main>

      <AiAssistantFab variant="landing" />
    </div>
  )
}
