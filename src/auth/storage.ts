import {
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
  STORAGE_ADMIN_PASSWORD,
  STORAGE_SESSION,
  STORAGE_USERS,
} from './constants'
import type { RegisteredCustomer, User } from './types'

function normalizeEmail(email: string) {
  return email.trim().toLowerCase()
}

export function readCustomers(): RegisteredCustomer[] {
  try {
    const raw = localStorage.getItem(STORAGE_USERS)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (x): x is RegisteredCustomer =>
        typeof x === 'object' &&
        x !== null &&
        'email' in x &&
        'name' in x &&
        'password' in x &&
        typeof (x as RegisteredCustomer).email === 'string' &&
        typeof (x as RegisteredCustomer).name === 'string' &&
        typeof (x as RegisteredCustomer).password === 'string',
    )
  } catch {
    return []
  }
}

export function saveCustomers(users: RegisteredCustomer[]) {
  localStorage.setItem(STORAGE_USERS, JSON.stringify(users))
}

export function readSession(): User | null {
  try {
    const raw = localStorage.getItem(STORAGE_SESSION)
    if (!raw) return null
    const u = JSON.parse(raw) as User
    if (!u?.email || !u?.role) return null
    return { email: u.email, name: u.name ?? u.email, role: u.role }
  } catch {
    return null
  }
}

export function writeSession(user: User | null) {
  if (!user) {
    localStorage.removeItem(STORAGE_SESSION)
    return
  }
  localStorage.setItem(STORAGE_SESSION, JSON.stringify(user))
}

export function isReservedAdminEmail(email: string) {
  return normalizeEmail(email) === normalizeEmail(ADMIN_EMAIL)
}

export function findCustomer(email: string, password: string) {
  const e = normalizeEmail(email)
  return readCustomers().find(
    (c) => normalizeEmail(c.email) === e && c.password === password,
  )
}

export function readAdminPassword(): string {
  try {
    const p = localStorage.getItem(STORAGE_ADMIN_PASSWORD)
    if (typeof p === 'string' && p.length >= 6) return p
  } catch {
    /* ignore */
  }
  return ADMIN_PASSWORD
}

function writeAdminPassword(password: string) {
  localStorage.setItem(STORAGE_ADMIN_PASSWORD, password)
}

export function changeAdminPassword(
  currentPassword: string,
  newPassword: string,
): { ok: true } | { ok: false; message: string } {
  if (readAdminPassword() !== currentPassword) {
    return { ok: false, message: 'Current password is incorrect.' }
  }
  if (newPassword.length < 6) {
    return { ok: false, message: 'New password must be at least 6 characters.' }
  }
  writeAdminPassword(newPassword)
  return { ok: true }
}

export function changeCustomerOwnPassword(
  email: string,
  currentPassword: string,
  newPassword: string,
): { ok: true } | { ok: false; message: string } {
  if (!findCustomer(email, currentPassword)) {
    return { ok: false, message: 'Current password is incorrect.' }
  }
  if (newPassword.length < 6) {
    return { ok: false, message: 'New password must be at least 6 characters.' }
  }
  const rows = readCustomers()
  const norm = normalizeEmail(email)
  const idx = rows.findIndex((c) => normalizeEmail(c.email) === norm)
  if (idx === -1) return { ok: false, message: 'Account not found.' }
  const next = [...rows]
  next[idx] = { ...next[idx], password: newPassword }
  saveCustomers(next)
  return { ok: true }
}

export function emailTaken(email: string) {
  const e = normalizeEmail(email)
  return readCustomers().some((c) => normalizeEmail(c.email) === e)
}

/** Adds a customer account from admin user management (does not sign anyone in). */
export function insertCustomer(input: {
  name: string
  email: string
  password: string
}): { ok: true; customer: RegisteredCustomer } | { ok: false; message: string } {
  const name = input.name.trim()
  const email = input.email.trim()
  if (!name || !email || !input.password) {
    return { ok: false, message: 'Name, email, and password are required.' }
  }
  if (input.password.length < 6) {
    return { ok: false, message: 'Password must be at least 6 characters.' }
  }
  if (isReservedAdminEmail(email)) {
    return { ok: false, message: 'This email is reserved for the admin account.' }
  }
  if (emailTaken(email)) {
    return { ok: false, message: 'An account with this email already exists.' }
  }
  const customer: RegisteredCustomer = {
    email,
    name,
    password: input.password,
    createdAt: new Date().toISOString(),
  }
  saveCustomers([...readCustomers(), customer])
  return { ok: true, customer }
}

export function updateCustomer(
  currentEmail: string,
  patch: { name: string; email: string; newPassword?: string },
): { ok: true } | { ok: false; message: string } {
  const customers = readCustomers()
  const oldNorm = normalizeEmail(currentEmail)
  const idx = customers.findIndex((c) => normalizeEmail(c.email) === oldNorm)
  if (idx === -1) return { ok: false, message: 'User not found.' }

  const name = patch.name.trim()
  const email = patch.email.trim()
  if (!name || !email) {
    return { ok: false, message: 'Name and email are required.' }
  }
  if (isReservedAdminEmail(email)) {
    return { ok: false, message: 'This email is reserved for the admin account.' }
  }

  const newNorm = normalizeEmail(email)
  if (
    newNorm !== oldNorm &&
    customers.some((c, i) => i !== idx && normalizeEmail(c.email) === newNorm)
  ) {
    return { ok: false, message: 'Another account already uses this email.' }
  }

  const row = { ...customers[idx], name, email }
  if (patch.newPassword !== undefined && patch.newPassword.length > 0) {
    if (patch.newPassword.length < 6) {
      return { ok: false, message: 'New password must be at least 6 characters.' }
    }
    row.password = patch.newPassword
  }

  const next = [...customers]
  next[idx] = row
  saveCustomers(next)
  return { ok: true }
}

export function deleteCustomer(email: string): boolean {
  const customers = readCustomers()
  const norm = normalizeEmail(email)
  const next = customers.filter((c) => normalizeEmail(c.email) !== norm)
  if (next.length === customers.length) return false
  saveCustomers(next)
  return true
}
