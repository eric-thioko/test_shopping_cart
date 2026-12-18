import { Button } from '../../components/Button'
import { formatPrice } from '../../lib/format'
import { strings } from '../../strings'
import { useCheckout } from '../checkout/useCheckout'
import styles from './CartSummary.module.css'
import { useCartTotals } from './useCartTotals'

export function CartSummary() {
  const { totalQuantity, subtotal } = useCartTotals()
  const { checkout, isPending, error } = useCheckout()

  return (
    <footer className={styles.summary}>
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
      <div className={styles.row}>
        <span>{strings.totalItems(totalQuantity)}</span>
        <span className={styles.total}>
          {strings.total} <strong>{formatPrice(subtotal)}</strong>
        </span>
      </div>
      <Button block onClick={checkout} disabled={isPending} aria-busy={isPending}>
        {isPending ? strings.processing : strings.checkout}
      </Button>
    </footer>
  )
}
