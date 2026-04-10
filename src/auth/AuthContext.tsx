import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { ADMIN_EMAIL } from './constants'
import {
  changeAdminPassword,
  changeCustomerOwnPassword,
  emailTaken,
  findCustomer,
  isReservedAdminEmail,
  readAdminPassword,
  readCustomers,
  readSession,
  saveCustomers,
  writeSession,
} from './storage'
import type { RegisteredCustomer, User } from './types'

type AuthContextValue = {
  user: User | null
  login: (
    email: string,
    password: string,
  ) => { ok: true; user: User } | { ok: false; message: string }
  register: (
    name: string,
    email: string,
    password: string,
  ) => { ok: true } | { ok: false; message: string }
  logout: () => void
  /** Keeps the signed-in customer session in sync if an admin edits their profile. */
  refreshCustomerSessionAfterAdminEdit: (
    previousEmail: string,
    profile: { name: string; email: string },
  ) => void
  /** Signs out the customer if their account was removed while they were logged in. */
  forceLogoutIfCustomerEmail: (email: string) => void
  changePassword: (
    currentPassword: string,
    newPassword: string,
  ) => { ok: true } | { ok: false; message: string }
}

const AuthContext = createContext<AuthContextValue | null>(null)

function normalizeEmail(email: string) {
  return email.trim().toLowerCase()
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => readSession())

  const login = useCallback((email: string, password: string) => {
    const e = normalizeEmail(email)
    if (e === normalizeEmail(ADMIN_EMAIL) && password === readAdminPassword()) {
      const u: User = { email: ADMIN_EMAIL, name: 'Administrator', role: 'admin' }
      writeSession(u)
      setUser(u)
      return { ok: true as const, user: u }
    }
    const customer = findCustomer(email, password)
    if (!customer) {
      return { ok: false as const, message: 'Invalid email or password.' }
    }
    const u: User = {
      email: customer.email.trim(),
      name: customer.name,
      role: 'customer',
    }
    writeSession(u)
    setUser(u)
    return { ok: true as const, user: u }
  }, [])

  const register = useCallback((name: string, email: string, password: string) => {
    const trimmedName = name.trim()
    const trimmedEmail = email.trim()
    if (!trimmedName || !trimmedEmail || !password) {
      return { ok: false as const, message: 'Please fill in all fields.' }
    }
    if (password.length < 6) {
      return { ok: false as const, message: 'Password must be at least 6 characters.' }
    }
    if (isReservedAdminEmail(trimmedEmail)) {
      return {
        ok: false as const,
        message: 'This email is reserved. Customers cannot register with it.',
      }
    }
    if (emailTaken(trimmedEmail)) {
      return { ok: false as const, message: 'An account with this email already exists.' }
    }
    const row: RegisteredCustomer = {
      email: trimmedEmail,
      name: trimmedName,
      password,
      createdAt: new Date().toISOString(),
    }
    const next = [...readCustomers(), row]
    saveCustomers(next)
    const u: User = { email: trimmedEmail, name: trimmedName, role: 'customer' }
    writeSession(u)
    setUser(u)
    return { ok: true as const }
  }, [])

  const logout = useCallback(() => {
    writeSession(null)
    setUser(null)
  }, [])

  const refreshCustomerSessionAfterAdminEdit = useCallback(
    (previousEmail: string, profile: { name: string; email: string }) => {
      const u = readSession()
      if (!u || u.role !== 'customer') return
      if (normalizeEmail(u.email) !== normalizeEmail(previousEmail)) return
      const updated: User = { ...u, name: profile.name, email: profile.email }
      writeSession(updated)
      setUser(updated)
    },
    [],
  )

  const forceLogoutIfCustomerEmail = useCallback((email: string) => {
    const u = readSession()
    if (u?.role === 'customer' && normalizeEmail(u.email) === normalizeEmail(email)) {
      writeSession(null)
      setUser(null)
    }
  }, [])

  const changePassword = useCallback(
    (currentPassword: string, newPassword: string) => {
      const u = readSession()
      if (!u) return { ok: false as const, message: 'You are not signed in.' }
      if (u.role === 'admin') {
        return changeAdminPassword(currentPassword, newPassword)
      }
      return changeCustomerOwnPassword(u.email, currentPassword, newPassword)
    },
    [],
  )

  const value = useMemo(
    () => ({
      user,
      login,
      register,
      logout,
      refreshCustomerSessionAfterAdminEdit,
      forceLogoutIfCustomerEmail,
      changePassword,
    }),
    [
      user,
      login,
      register,
      logout,
      refreshCustomerSessionAfterAdminEdit,
      forceLogoutIfCustomerEmail,
      changePassword,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

/** Auth hook paired with `AuthProvider` (same module keeps context private). */
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
