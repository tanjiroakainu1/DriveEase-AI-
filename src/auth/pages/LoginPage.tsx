import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { AuthCard } from '../../components/AuthCard'
import {
  ADMIN_EMAIL,
  DEMO_CUSTOMER_EMAIL,
  DEMO_CUSTOMER_NAME,
  DEMO_CUSTOMER_PASSWORD,
} from '../constants'
import { emailTaken, insertCustomer, readAdminPassword } from '../storage'
import { useAuth } from '../AuthContext'
import { BRAND_NAME } from '../../lib/branding'
import { ui } from '../../lib/ui'

export function LoginPage() {
  const { login, user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from =
    (location.state as { from?: { pathname?: string } } | null)?.from?.pathname ?? null

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  if (user) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/customer'} replace />
  }

  function navigateAfterLogin(role: 'admin' | 'customer') {
    if (role === 'admin') {
      navigate(from?.startsWith('/admin') ? from : '/admin', { replace: true })
      return
    }
    navigate(from?.startsWith('/customer') ? from : '/customer', { replace: true })
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    const result = login(email, password)
    if (!result.ok) {
      setError(result.message)
      return
    }
    navigateAfterLogin(result.user.role)
  }

  function quickSignInAdmin() {
    setError(null)
    const adminPw = readAdminPassword()
    setEmail(ADMIN_EMAIL)
    setPassword(adminPw)
    const result = login(ADMIN_EMAIL, adminPw)
    if (!result.ok) {
      setError(result.message)
      return
    }
    navigateAfterLogin('admin')
  }

  function quickSignInCustomer() {
    setError(null)
    if (!emailTaken(DEMO_CUSTOMER_EMAIL)) {
      const inserted = insertCustomer({
        name: DEMO_CUSTOMER_NAME,
        email: DEMO_CUSTOMER_EMAIL,
        password: DEMO_CUSTOMER_PASSWORD,
      })
      if (!inserted.ok) {
        setError(inserted.message)
        return
      }
    }
    setEmail(DEMO_CUSTOMER_EMAIL)
    setPassword(DEMO_CUSTOMER_PASSWORD)
    const result = login(DEMO_CUSTOMER_EMAIL, DEMO_CUSTOMER_PASSWORD)
    if (!result.ok) {
      setError(result.message)
      return
    }
    navigateAfterLogin('customer')
  }

  return (
    <AuthCard
      title="Sign in"
      subtitle={`Access your ${BRAND_NAME} account. Customers use email and password; admins sign in with team credentials. Quick sign-in loads demo accounts instantly.`}
      footer={
        <p className="text-center text-sm leading-relaxed text-zinc-400">
          New to {BRAND_NAME}?{' '}
          <Link to="/register" className="font-medium text-brand-300 transition hover:text-brand-200">
            Create a customer account
          </Link>
        </p>
      }
    >
      <div className="rounded-xl border border-white/[0.1] bg-white/[0.06] p-4 shadow-inner shadow-black/10 ring-1 ring-white/[0.05] backdrop-blur-sm">
        <p className="text-xs font-semibold uppercase tracking-wide text-brand-300">Quick sign-in</p>
        <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
          Try the app with one tap. Admin:{' '}
          <span className="font-mono text-[11px] text-zinc-200">{ADMIN_EMAIL}</span> · Demo
          customer:{' '}
          <span className="font-mono text-[11px] text-zinc-200">{DEMO_CUSTOMER_EMAIL}</span>
        </p>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:gap-3">
          <button
            type="button"
            onClick={quickSignInAdmin}
            className={`${ui.authBtnSecondary} flex-1 border-brand-400/35 bg-brand-500/15 text-white hover:border-brand-300/50 hover:bg-brand-500/25`}
          >
            Sign in as admin
          </button>
          <button type="button" onClick={quickSignInCustomer} className={`${ui.authBtnSecondary} flex-1`}>
            Sign in as customer
          </button>
        </div>
      </div>

      <div className="relative my-8">
        <div className="absolute inset-0 flex items-center" aria-hidden>
          <span className="w-full border-t border-white/10" />
        </div>
        <div className="relative flex justify-center text-xs">
          <span className="bg-stone-900/95 px-3 text-zinc-500 backdrop-blur-sm">or enter your details</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {error ? (
          <p role="alert" className={ui.alertErrorOnDark}>
            {error}
          </p>
        ) : null}
        <div>
          <label htmlFor="login-email" className={ui.authFormLabel}>
            Email
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className={ui.authFormInput}
          />
        </div>
        <div>
          <label htmlFor="login-password" className={ui.authFormLabel}>
            Password
          </label>
          <input
            id="login-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className={ui.authFormInput}
          />
        </div>
        <button type="submit" className={ui.btnPrimaryBlock}>
          Sign in
        </button>
      </form>
    </AuthCard>
  )
}
