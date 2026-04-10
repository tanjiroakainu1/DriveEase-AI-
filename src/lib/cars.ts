import { SEED_CARS, type Car } from '../data/cars'

/** Unchanged key so existing browser data keeps working. */
const KEY = 'car_rental_fleet'

const listeners = new Set<() => void>()

/** Bumps when the cars catalog changes; stable primitive for `useSyncExternalStore` snapshots. */
let carsStoreRevision = 0

export function getCarsStoreRevision(): number {
  return carsStoreRevision
}

export function subscribeCarsStore(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function notify() {
  carsStoreRevision += 1
  listeners.forEach((fn) => fn())
}

function normalizeRow(raw: unknown): Car | null {
  if (typeof raw !== 'object' || raw === null) return null
  const o = raw as Record<string, unknown>
  const id = o.id
  const make = o.make
  const model = o.model
  const year = o.year
  const dailyRate = o.dailyRate
  const category = o.category
  const image = o.image
  const description = o.description
  if (
    typeof id !== 'string' ||
    typeof make !== 'string' ||
    typeof model !== 'string' ||
    typeof year !== 'number' ||
    typeof dailyRate !== 'number' ||
    typeof category !== 'string' ||
    typeof image !== 'string'
  ) {
    return null
  }
  return {
    id,
    make,
    model,
    year,
    dailyRate,
    category,
    image,
    description: typeof description === 'string' ? description : '',
  }
}

function persist(rows: Car[]) {
  localStorage.setItem(KEY, JSON.stringify(rows))
}

function writeAll(rows: Car[]) {
  persist(rows)
  notify()
}

/**
 * Loads the cars catalog from storage. If the key has never been set, seeds from `SEED_CARS`.
 * A stored empty array `[]` is kept (catalog cleared in cars management).
 * Read-time seed/repair uses `persist` only (no `notify`) so we never notify subscribers during render.
 */
export function listCars(): Car[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw === null) {
      persist([...SEED_CARS])
      return [...SEED_CARS]
    }
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) {
      persist([...SEED_CARS])
      return [...SEED_CARS]
    }
    return parsed.map(normalizeRow).filter((c): c is Car => c !== null)
  } catch {
    persist([...SEED_CARS])
    return [...SEED_CARS]
  }
}

export function getCarById(id: string): Car | undefined {
  return listCars().find((c) => c.id === id)
}

export function createCar(input: Omit<Car, 'id'>): Car {
  const rows = listCars()
  const car: Car = {
    ...input,
    id: crypto.randomUUID(),
    description: input.description?.trim() ?? '',
  }
  writeAll([...rows, car])
  return car
}

export function updateCar(id: string, patch: Partial<Omit<Car, 'id'>>): Car | null {
  const rows = listCars()
  const idx = rows.findIndex((c) => c.id === id)
  if (idx === -1) return null
  const prev = rows[idx]
  const next: Car = {
    ...prev,
    ...patch,
    id: prev.id,
    description: patch.description !== undefined ? patch.description.trim() : prev.description,
  }
  const copy = [...rows]
  copy[idx] = next
  writeAll(copy)
  return next
}

export function deleteCar(id: string): boolean {
  const rows = listCars()
  const next = rows.filter((c) => c.id !== id)
  if (next.length === rows.length) return false
  writeAll(next)
  return true
}
