import { useId } from 'react'
import { Button } from '../../components/Button'
import { useModalDialog } from '../../hooks/useModalDialog'
import { strings } from '../../strings'
import { useCartStore } from './cartStore'
import styles from './CartDrawer.module.css'
import { CartLineItem } from './CartLineItem'
import { CartSummary } from './CartSummary'

/**
 * Slide-in cart built on a modal <dialog>. Closes via ×, Esc or a backdrop click.
 * Clicks inside the panel never close it (the legacy page's B1 bug).
 */
export function CartDrawer() {
  const isOpen = useCartStore((state) => state.isOpen)
  const close = useCartStore((state) => state.close)
  const lines = useCartStore((state) => state.lines)
  const titleId = useId()
  const { ref, onBackdropClick } = useModalDialog(isOpen, close)

  return (
    <dialog ref={ref} className={styles.drawer} aria-labelledby={titleId} onClick={onBackdropClick}>
      <div className={styles.panel}>
        <header className={styles.header}>
          <h2 id={titleId} className={styles.title}>
            {strings.cart}
          </h2>
          <button type="button" className={styles.close} onClick={close} aria-label={strings.closeCart}>
            ×
          </button>
        </header>

        {lines.length === 0 ? (
          <div className={styles.empty}>
            <span className={styles.emptyIcon} aria-hidden="true">
              🛒
            </span>
            <p>{strings.emptyCart}</p>
            <Button variant="secondary" onClick={close}>
              {strings.continueShopping}
            </Button>
          </div>
        ) : (
          <>
            <ul className={styles.lines}>
              {lines.map((line) => (
                <CartLineItem key={line.product.id} line={line} />
              ))}
            </ul>
            <CartSummary />
          </>
        )}
      </div>
    </dialog>
  )
}
