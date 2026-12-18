import { Button } from '../../components/Button'
import { strings } from '../../strings'
import styles from './Catalog.module.css'
import { ProductGrid, ProductGridSkeleton } from './ProductGrid'
import { SearchBox } from './SearchBox'
import { useProductSearch } from './useProductSearch'
import { useProducts } from './useProducts'

/** Catalogue section: search box + product grid with loading, error and empty states. */
export function Catalog() {
  const { status, products, retry } = useProducts()
  const { query, setQuery, appliedQuery, results, isStale } = useProductSearch(products)

  return (
    <section className={styles.catalog} aria-busy={status === 'loading'}>
      <div className={styles.toolbar}>
        <SearchBox value={query} onChange={setQuery} disabled={status !== 'success'} />
        {status === 'success' && (
          <p className={styles.count} role="status">
            {strings.resultCount(results.length)}
          </p>
        )}
      </div>

      {status === 'loading' && (
        <>
          <p role="status" className="visually-hidden">
            {strings.loading}
          </p>
          <ProductGridSkeleton />
        </>
      )}

      {status === 'error' && (
        <div className={styles.message} role="alert">
          <p>{strings.loadError}</p>
          <Button onClick={retry}>{strings.retry}</Button>
        </div>
      )}

      {status === 'success' &&
        (results.length > 0 ? (
          <ProductGrid products={results} isStale={isStale} />
        ) : (
          <div className={styles.message}>
            <p>{strings.noResults(appliedQuery.trim())}</p>
            <Button variant="secondary" onClick={() => setQuery('')}>
              {strings.clearSearch}
            </Button>
          </div>
        ))}
    </section>
  )
}
