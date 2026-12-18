import { strings } from '../../strings'
import { useCartStore } from './cartStore'
import styles from './CartButton.module.css'
import { useCartTotals } from './useCartTotals'

/** Header button that opens the cart; the badge shows the total quantity (F3.1). */
export function CartButton() {
  const open = useCartStore((state) => state.open)
  const { totalQuantity } = useCartTotals()

  return (
    <button
      type="button"
      className={styles.button}
      onClick={open}
      aria-haspopup="dialog"
      aria-label={strings.cartButtonLabel(totalQuantity)}
    >
      <span aria-hidden="true">🛒</span>
      <span className={styles.label}>{strings.cart}</span>
      {totalQuantity > 0 && (
        <span key={totalQuantity} className={styles.badge} aria-hidden="true">
          {totalQuantity > 99 ? '99+' : totalQuantity}
        </span>
      )}
    </button>
  )
}
