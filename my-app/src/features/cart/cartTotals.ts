import type { CartLine, CartTotals } from '../../types'

/** Pure derivation of cart totals; totals are never stored, so they cannot drift. */
export function computeTotals(lines: readonly CartLine[]): CartTotals {
  return lines.reduce<CartTotals>(
    (totals, { product, quantity }) => ({
      totalQuantity: totals.totalQuantity + quantity,
      subtotal: totals.subtotal + product.price * quantity,
    }),
    { totalQuantity: 0, subtotal: 0 },
  )
}
