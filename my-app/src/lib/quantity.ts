export const MIN_QUANTITY = 1
export const MAX_QUANTITY = 99

/** Forces any number into an integer within [MIN_QUANTITY, MAX_QUANTITY]. */
export function clampQuantity(value: number): number {
  if (!Number.isFinite(value)) return MIN_QUANTITY
  return Math.min(MAX_QUANTITY, Math.max(MIN_QUANTITY, Math.trunc(value)))
}

/**
 * Parses what the user typed into a quantity field.
 * Returns `null` for empty, zero, negative or non-numeric input (caller reverts),
 * and clamps values above the maximum.
 */
export function parseQuantity(raw: string): number | null {
  const text = raw.trim()
  if (!/^\d+$/.test(text)) return null
  const value = Number(text)
  if (value < MIN_QUANTITY) return null
  return Math.min(value, MAX_QUANTITY)
}
