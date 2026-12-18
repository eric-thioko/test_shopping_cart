import { useCallback } from 'react'
import { useToast } from '../../components/toast/useToast'
import { strings } from '../../strings'
import type { Product } from '../../types'
import { useCartStore } from './cartStore'

/** Adds a product to the cart and gives the user feedback (F2). */
export function useAddToCart(): (product: Product) => void {
  const add = useCartStore((state) => state.add)
  const { notify } = useToast()

  return useCallback(
    (product: Product) => {
      add(product)
      notify(strings.addedToCart(product.name), { tone: 'success' })
    },
    [add, notify],
  )
}
