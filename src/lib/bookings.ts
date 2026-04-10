import { addDaysToLocalISODate, localDateISO } from './dates'
import { getCarById } from './cars'

export type BookingStatus = 'pending' | 'confirmed' | 'cancelled'

export type PaymentStatus = 'unpaid' | 'paid'

export type PaymentHistoryEntry = {
  at: string
  actor: 'customer' | 'admin'
  from: PaymentStatus
  to: PaymentStatus
}

export type Booking = {
  id: string
  carId: string
  customerEmail: string
  customerName: string
  startDate: string
  endDate: string
  /** Grand total in Philippine pesos (PHP). */
  total: number
  status: BookingStatus
  createdAt: string
  paymentStatus: PaymentStatus
  /** Set when customer pays via GCash at booking time. */
  paymentMethod?: 'gcash'
  gcashNumber?: string
  paymentHistory: PaymentHistoryEntry[]
}

const KEY = 'car_rental_bookings'

const bookingListeners = new Set<() => void>()
let bookingsStoreRevision = 0

export function getBookingsStoreRevision(): number {
  return bookingsStoreRevision
}

export function subscribeBookingsStore(listener: () => void) {
  bookingListeners.add(listener)
  return () => bookingListeners.delete(listener)
}

function notifyBookingsStore() {
  bookingsStoreRevision += 1
  bookingListeners.forEach((fn) => fn())
}

/** Normalize PH mobile for GCash: 09XXXXXXXXX (11 digits). */
export function normalizeGcashDigits(input: string): string {
  let s = input.replace(/\D/g, '')
  if (s.startsWith('63') && s.length >= 11) {
    s = `0${s.slice(2)}`
  }
  return s
}

export function validateGcashNumber(input: string): string | null {
  const d = normalizeGcashDigits(input)
  if (/^09\d{9}$/.test(d)) return d
  return null
}

function isPaymentHistoryEntry(x: unknown): x is PaymentHistoryEntry {
  if (!x || typeof x !== 'object') return false
  const o = x as Record<string, unknown>
  return (
    typeof o.at === 'string' &&
    (o.actor === 'customer' || o.actor === 'admin') &&
    (o.from === 'paid' || o.from === 'unpaid') &&
    (o.to === 'paid' || o.to === 'unpaid')
  )
}

function normalizeBooking(row: unknown): Booking | null {
  if (!row || typeof row !== 'object') return null
  const r = row as Record<string, unknown>
  const id = typeof r.id === 'string' ? r.id : ''
  if (!id) return null

  const histRaw = r.paymentHistory
  const paymentHistory = Array.isArray(histRaw)
    ? histRaw.filter(isPaymentHistoryEntry)
    : []

  const ps = r.paymentStatus === 'paid' ? 'paid' : 'unpaid'

  return {
    id,
    carId: typeof r.carId === 'string' ? r.carId : '',
    customerEmail: typeof r.customerEmail === 'string' ? r.customerEmail : '',
    customerName: typeof r.customerName === 'string' ? r.customerName : '',
    startDate: typeof r.startDate === 'string' ? r.startDate : '',
    endDate: typeof r.endDate === 'string' ? r.endDate : '',
    total: typeof r.total === 'number' && Number.isFinite(r.total) ? r.total : 0,
    status:
      r.status === 'pending' || r.status === 'confirmed' || r.status === 'cancelled'
        ? r.status
        : 'confirmed',
    createdAt: typeof r.createdAt === 'string' ? r.createdAt : new Date().toISOString(),
    paymentStatus: ps,
    paymentMethod: r.paymentMethod === 'gcash' ? 'gcash' : undefined,
    gcashNumber: typeof r.gcashNumber === 'string' ? r.gcashNumber : undefined,
    paymentHistory,
  }
}

function readAll(): Booking[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    const rows = parsed.map(normalizeBooking).filter((b): b is Booking => b !== null)
    return rows
  } catch {
    return []
  }
}

function writeAll(rows: Booking[]) {
  localStorage.setItem(KEY, JSON.stringify(rows))
  notifyBookingsStore()
}

export function listBookings(): Booking[] {
  return readAll().sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  )
}

export function listBookingsForCustomer(email: string) {
  const e = email.trim().toLowerCase()
  return listBookings().filter((b) => b.customerEmail.trim().toLowerCase() === e)
}

export function createBooking(input: {
  carId: string
  customerEmail: string
  customerName: string
  startDate: string
  endDate: string
  gcashNumber: string
}): { ok: true; booking: Booking } | { ok: false; message: string } {
  const car = getCarById(input.carId)
  if (!car) return { ok: false, message: 'Vehicle not found.' }

  const gcash = validateGcashNumber(input.gcashNumber)
  if (!gcash) {
    return {
      ok: false,
      message: 'Enter a valid GCash number (11 digits, e.g. 09533852421).',
    }
  }

  const startStr = input.startDate.trim()
  const endStr = input.endDate.trim()
  const today = localDateISO()

  if (!/^\d{4}-\d{2}-\d{2}$/.test(startStr) || !/^\d{4}-\d{2}-\d{2}$/.test(endStr)) {
    return { ok: false, message: 'Invalid dates.' }
  }
  if (startStr < today) {
    return { ok: false, message: 'Start date cannot be in the past.' }
  }
  if (endStr < today) {
    return { ok: false, message: 'End date cannot be in the past.' }
  }
  const minEnd = addDaysToLocalISODate(startStr, 1)
  if (endStr < minEnd) {
    return { ok: false, message: 'End date must be at least the day after start date.' }
  }

  const start = new Date(startStr)
  const end = new Date(endStr)
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return { ok: false, message: 'Invalid dates.' }
  }
  if (end <= start) {
    return { ok: false, message: 'End date must be after start date.' }
  }
  const days = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (86400 * 1000)))
  const total = days * car.dailyRate
  const createdAt = new Date().toISOString()
  const booking: Booking = {
    id: crypto.randomUUID(),
    carId: car.id,
    customerEmail: input.customerEmail.trim(),
    customerName: input.customerName.trim(),
    startDate: startStr,
    endDate: endStr,
    total,
    status: 'confirmed',
    createdAt,
    paymentStatus: 'unpaid',
    paymentMethod: 'gcash',
    gcashNumber: gcash,
    paymentHistory: [],
  }
  const next = [...readAll(), booking]
  writeAll(next)
  return { ok: true, booking }
}

export function updateBookingStatus(id: string, status: BookingStatus) {
  const rows = readAll()
  const idx = rows.findIndex((b) => b.id === id)
  if (idx === -1) return false
  rows[idx] = { ...rows[idx], status }
  writeAll(rows)
  return true
}

/** Only the admin UI should call this; customers see payment status read-only. */
export function updateBookingPaymentStatus(id: string, next: PaymentStatus): boolean {
  const rows = readAll()
  const idx = rows.findIndex((b) => b.id === id)
  if (idx === -1) return false
  const cur = rows[idx]
  if (cur.paymentStatus === next) return true

  const entry: PaymentHistoryEntry = {
    at: new Date().toISOString(),
    actor: 'admin',
    from: cur.paymentStatus,
    to: next,
  }
  rows[idx] = {
    ...cur,
    paymentStatus: next,
    paymentHistory: [...cur.paymentHistory, entry],
  }
  writeAll(rows)
  return true
}
