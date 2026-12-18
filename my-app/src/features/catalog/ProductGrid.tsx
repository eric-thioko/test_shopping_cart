import type { Product } from '../../types'
import { useAddToCart } from '../cart/useAddToCart'
import { ProductCard } from './ProductCard'
import styles from './ProductGrid.module.css'

interface ProductGridProps {
  products: readonly Product[]
  /** True while a newer search is rendering in the background. */
  isStale?: boolean
}

export function ProductGrid({ products, isStale = false }: ProductGridProps) {
  const addToCart = useAddToCart()

  return (
    <ul className={styles.grid} data-stale={isStale || undefined}>
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard product={product} onAdd={addToCart} />
        </li>
      ))}
    </ul>
  )
}

/** Placeholder cards shown while the catalogue loads (keeps layout stable, no shift). */
export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <ul className={styles.grid} aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <li key={index} className={styles.skeleton} />
      ))}
    </ul>
  )
}
