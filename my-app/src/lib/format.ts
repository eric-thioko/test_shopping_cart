const priceFormatter = new Intl.NumberFormat('zh-TW', { maximumFractionDigits: 0 })

/** 8999 → "NT$ 8,999" */
export function formatPrice(amount: number): string {
  return `NT$ ${priceFormatter.format(amount)}`
}
