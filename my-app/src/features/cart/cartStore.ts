import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { MAX_QUANTITY, clampQuantity } from '../../lib/quantity'
import type { CartLine, Product, ProductId } from '../../types'

interface CartState {
  lines: CartLine[]
  isOpen: boolean
}

interface CartActions {
  /** Adds one unit; merges with an existing line and caps at MAX_QUANTITY. */
  add: (product: Product) => void
  /** Sets an exact quantity (clamped to 1–99). Removal is explicit via `remove`. */
  setQuantity: (id: ProductId, quantity: number) => void
  remove: (id: ProductId) => void
  clear: () => void
  open: () => void
  close: () => void
}

export type CartStore = CartState & CartActions

const STORAGE_KEY = 'shopping-cart'
const STORAGE_VERSION = 1

function updateQuantity(lines: CartLine[], id: ProductId, next: (current: number) => number): CartLine[] {
  return lines.map((line) => (line.product.id === id ? { ...line, quantity: clampQuantity(next(line.quantity)) } : line))
}

function isCartLine(value: unknown): value is CartLine {
  if (typeof value !== 'object' || value === null) return false
  const { product, quantity } = value as Partial<CartLine>
  return (
    typeof product === 'object' &&
    product !== null &&
    typeof product.id === 'number' &&
    typeof product.name === 'string' &&
    typeof product.price === 'number' &&
    typeof product.emoji === 'string' &&
    Number.isInteger(quantity)
  )
}

/** Keeps only well-formed lines from untrusted storage data. */
export function sanitizeLines(value: unknown): CartLine[] {
  if (!Array.isArray(value)) return []
  return value.filter(isCartLine).map((line) => ({ ...line, quantity: clampQuantity(line.quantity) }))
}

export const useCartStore = create<CartStore>()(
  persist(
    (set) => ({
      lines: [],
      isOpen: false,

      add: (product) =>
        set(({ lines }) =>
          lines.some((line) => line.product.id === product.id)
            ? { lines: updateQuantity(lines, product.id, (q) => Math.min(q + 1, MAX_QUANTITY)) }
            : { lines: [...lines, { product, quantity: 1 }] },
        ),

      setQuantity: (id, quantity) => set(({ lines }) => ({ lines: updateQuantity(lines, id, () => quantity) })),

      remove: (id) => set(({ lines }) => ({ lines: lines.filter((line) => line.product.id !== id) })),

      clear: () => set({ lines: [] }),
      open: () => set({ isOpen: true }),
      close: () => set({ isOpen: false }),
    }),
    {
      name: STORAGE_KEY,
      version: STORAGE_VERSION,
      storage: createJSONStorage(() => localStorage),
      // Only the cart contents are persisted, never UI state such as `isOpen`.
      partialize: ({ lines }) => ({ lines }),
      merge: (persisted, current) => ({
        ...current,
        lines: sanitizeLines((persisted as Partial<CartState> | undefined)?.lines),
      }),
    },
  ),
)
