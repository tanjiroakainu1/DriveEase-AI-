import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { AuthCard } from '../../components/AuthCard'
import { BRAND_NAME } from '../../lib/branding'
import { useAuth } from '../AuthContext'
import { ui } from '../../lib/ui'

export function RegisterPage() {
  const { register, user } = useAuth()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  if (user) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/customer'} replace />
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    const result = register(name, email, password)
    if (!result.ok) {
      setError(result.message)
      return
    }
    navigate('/customer', { replace: true })
  }

  return (
    <AuthCard
      title="Create your account"
      subtitle={`Join ${BRAND_NAME} as a customer to browse cars, book rentals in PHP, and track your trips. Administrator accounts are not created here.`}
      footer={
        <p className="text-center text-sm leading-relaxed text-zinc-400">
          Already registered?{' '}
          <Link to="/login" className="font-medium text-brand-300 transition hover:text-brand-200">
            Sign in to {BRAND_NAME}
          </Link>
        </p>
      }
    >
      <div className="mb-6 rounded-xl border border-white/[0.1] bg-white/[0.06] px-4 py-3 ring-1 ring-white/[0.05] backdrop-blur-sm">
        <p className="text-xs font-semibold text-zinc-200">What you can do</p>
        <ul className="mt-2 list-inside list-disc space-y-1.5 pl-0.5 text-xs leading-relaxed text-zinc-400 marker:text-brand-400">
          <li>Reserve vehicles with start and end dates (no past dates).</li>
          <li>See prices in Philippine pesos (PHP) before you confirm.</li>
          <li>View and refresh your bookings anytime from the customer area.</li>
        </ul>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {error ? (
          <p role="alert" className={ui.alertErrorOnDark}>
            {error}
          </p>
        ) : null}
        <div>
          <label htmlFor="reg-name" className={ui.authFormLabel}>
            Full name
          </label>
          <input
            id="reg-name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className={ui.authFormInput}
          />
        </div>
        <div>
          <label htmlFor="reg-email" className={ui.authFormLabel}>
            Email
          </label>
          <input
            id="reg-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className={ui.authFormInput}
          />
        </div>
        <div>
          <label htmlFor="reg-password" className={ui.authFormLabel}>
            Password
          </label>
          <input
            id="reg-password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
            className={ui.authFormInput}
          />
          <p className={ui.authFormHint}>At least 6 characters.</p>
        </div>
        <button type="submit" className={ui.btnPrimaryBlock}>
          Create account
        </button>
      </form>
    </AuthCard>
  )
}
