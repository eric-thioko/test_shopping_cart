import { useDeferredValue, useMemo, useState } from 'react'
import { filterProducts } from '../../lib/search'
import type { Product } from '../../types'

/**
 * Search state + filtered results (F4). `useDeferredValue` keeps typing responsive:
 * React renders the input immediately and the (possibly heavier) list in the background.
 */
export function useProductSearch(products: readonly Product[]) {
  const [query, setQuery] = useState('')
  const appliedQuery = useDeferredValue(query)
  const results = useMemo(() => filterProducts(products, appliedQuery), [products, appliedQuery])

  return {
    query,
    setQuery,
    appliedQuery,
    results,
    isStale: query !== appliedQuery,
  }
}
