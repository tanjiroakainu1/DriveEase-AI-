import { useSyncExternalStore } from 'react'
import {
  getBookingsStoreRevision,
  listBookings,
  subscribeBookingsStore,
} from '../lib/bookings'

export function useBookingsList() {
  useSyncExternalStore(subscribeBookingsStore, getBookingsStoreRevision, () => 0)
  return listBookings()
}
