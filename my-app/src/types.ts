export type ProductId = number

export interface Product {
  id: ProductId
  name: string
  /** Price in NT$ (whole dollars). */
  price: number
  /** Placeholder artwork until real product images exist. */
  emoji: string
}

export interface CartLine {
  product: Product
  quantity: number
}

export interface CartTotals {
  totalQuantity: number
  subtotal: number
}
