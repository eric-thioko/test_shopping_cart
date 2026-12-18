import { memo } from 'react'
import { Button } from '../../components/Button'
import { formatPrice } from '../../lib/format'
import { strings } from '../../strings'
import type { Product } from '../../types'
import styles from './ProductCard.module.css'

interface ProductCardProps {
  product: Product
  onAdd: (product: Product) => void
}

/** Memoised: cards only re-render when their product or the add handler changes. */
export const ProductCard = memo(function ProductCard({ product, onAdd }: ProductCardProps) {
  return (
    <article className={styles.card}>
      <div className={styles.image} aria-hidden="true">
        {product.emoji}
      </div>
      <h3 className={styles.title}>{product.name}</h3>
      <p className={styles.price}>{formatPrice(product.price)}</p>
      <Button
        variant="primary"
        block
        className={styles.add}
        onClick={() => onAdd(product)}
        aria-label={strings.addToCartLabel(product.name)}
      >
        {strings.addToCart}
      </Button>
    </article>
  )
})
