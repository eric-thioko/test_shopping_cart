import { useCallback, useEffect, useState } from 'react'
import { fetchProducts } from '../../api/products'
import type { Product } from '../../types'

type ProductsState =
  | { status: 'loading' }
  | { status: 'error'; error: unknown }
  | { status: 'success'; products: Product[] }

const NO_PRODUCTS: Product[] = []

/** Loads the catalogue with loading / error / retry states. In-flight requests are aborted on unmount. */
export function useProducts() {
  const [state, setState] = useState<ProductsState>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    fetchProducts(controller.signal).then(
      (products) => setState({ status: 'success', products }),
      (error: unknown) => {
        if (!controller.signal.aborted) setState({ status: 'error', error })
      },
    )
    return () => controller.abort()
  }, [attempt])

  const retry = useCallback(() => {
    setState({ status: 'loading' })
    setAttempt((n) => n + 1)
  }, [])

  return {
    status: state.status,
    products: state.status === 'success' ? state.products : NO_PRODUCTS,
    retry,
  }
}
