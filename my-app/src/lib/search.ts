import type { Product } from '../types'

export function normalizeQuery(query: string): string {
  return query.trim().toLocaleLowerCase()
}

/** Case-insensitive partial match on the product name. An empty query matches everything. */
export function matchesQuery(product: Product, query: string): boolean {
  const needle = normalizeQuery(query)
  return needle === '' || product.name.toLocaleLowerCase().includes(needle)
}

export function filterProducts(products: readonly Product[], query: string): Product[] {
  return products.filter((product) => matchesQuery(product, query))
}
