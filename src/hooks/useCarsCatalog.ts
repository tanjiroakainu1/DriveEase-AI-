import { useSyncExternalStore } from 'react'
import {
  getCarsStoreRevision,
  listCars,
  subscribeCarsStore,
} from '../lib/cars'

/**
 * Subscribes to the persisted cars catalog. Uses a numeric revision for `useSyncExternalStore`
 * because `listCars()` returns a new array each call—using that as the snapshot causes an infinite loop.
 */
export function useCarsCatalog() {
  useSyncExternalStore(subscribeCarsStore, getCarsStoreRevision, () => 0)
  return listCars()
}
