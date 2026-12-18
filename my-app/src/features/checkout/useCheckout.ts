import { useCallback, useState } from 'react'
import { submitOrder } from '../../api/orders'
import { useConfirm } from '../../components/confirm/useConfirm'
import { useToast } from '../../components/toast/useToast'
import { formatPrice } from '../../lib/format'
import { strings } from '../../strings'
import { computeTotals } from '../cart/cartTotals'
import { useCartStore } from '../cart/cartStore'

/**
 * Checkout flow: confirm (F1.1) → submit while the dialog shows a busy state (F1.5)
 * → on success clear the cart, close the drawer and toast (F2.4); on failure keep the cart and expose `error`.
 */
export function useCheckout() {
  const lines = useCartStore((state) => state.lines)
  const clear = useCartStore((state) => state.clear)
  const closeCart = useCartStore((state) => state.close)
  const confirm = useConfirm()
  const { notify } = useToast()
  const [isPending, setIsPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const checkout = useCallback(async () => {
    if (lines.length === 0 || isPending) return
    setError(null)
    const { totalQuantity, subtotal } = computeTotals(lines)

    try {
      const confirmed = await confirm({
        title: strings.checkoutTitle,
        message: strings.checkoutMessage(totalQuantity, formatPrice(subtotal)),
        confirmLabel: strings.checkoutConfirm,
        action: async () => {
          setIsPending(true)
          try {
            await submitOrder(lines)
          } finally {
            setIsPending(false)
          }
        },
      })
      if (!confirmed) return

      clear()
      closeCart() // close the modal drawer first so the toast is not behind an inert page
      notify(strings.checkoutSuccess, { tone: 'success' })
    } catch {
      setError(strings.checkoutError)
    }
  }, [clear, closeCart, confirm, isPending, lines, notify])

  return { checkout, isPending, error }
}
