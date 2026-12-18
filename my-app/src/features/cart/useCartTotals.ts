import { useMemo } from 'react'
import type { CartTotals } from '../../types'
import { computeTotals } from './cartTotals'
import { useCartStore } from './cartStore'

/** Total quantity (sum of all line quantities) and subtotal, derived from the store. */
export function useCartTotals(): CartTotals {
  const lines = useCartStore((state) => state.lines)
  return useMemo(() => computeTotals(lines), [lines])
}
