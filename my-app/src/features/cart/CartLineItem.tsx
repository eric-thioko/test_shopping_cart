import { useConfirm } from '../../components/confirm/useConfirm'
import { formatPrice } from '../../lib/format'
import { strings } from '../../strings'
import type { CartLine } from '../../types'
import { useCartStore } from './cartStore'
import styles from './CartLineItem.module.css'
import { QuantityInput } from './QuantityInput'

export function CartLineItem({ line }: { line: CartLine }) {
  const { product, quantity } = line
  const setQuantity = useCartStore((state) => state.setQuantity)
  const remove = useCartStore((state) => state.remove)
  const confirm = useConfirm()

  async function requestRemove() {
    const confirmed = await confirm({
      title: strings.removeTitle(product.name),
      message: strings.removeMessage,
      confirmLabel: strings.remove,
      destructive: true,
    })
    if (confirmed) remove(product.id)
  }

  return (
    <li className={styles.line}>
      <span className={styles.thumb} aria-hidden="true">
        {product.emoji}
      </span>
      <div className={styles.info}>
        <p className={styles.name}>{product.name}</p>
        <p className={styles.unitPrice}>{formatPrice(product.price)}</p>
      </div>
      <div className={styles.quantity}>
        <QuantityInput
          value={quantity}
          label={strings.quantityLabel(product.name)}
          decreaseLabel={strings.decreaseLabel(product.name)}
          increaseLabel={strings.increaseLabel(product.name)}
          onChange={(next) => setQuantity(product.id, next)}
          onDecrementBelowMin={requestRemove}
        />
      </div>
      <p className={styles.lineTotal}>{formatPrice(product.price * quantity)}</p>
      <button type="button" className={styles.remove} onClick={requestRemove} aria-label={strings.removeLabel(product.name)}>
        {strings.remove}
      </button>
    </li>
  )
}
