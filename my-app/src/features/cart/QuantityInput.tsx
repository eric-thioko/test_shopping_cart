import { useState, type KeyboardEvent } from 'react'
import { MAX_QUANTITY, MIN_QUANTITY, parseQuantity } from '../../lib/quantity'
import styles from './QuantityInput.module.css'

interface QuantityInputProps {
  value: number
  label: string
  decreaseLabel: string
  increaseLabel: string
  onChange: (quantity: number) => void
  /** Called when "−" is pressed at the minimum, so the parent can ask before removing (F1.2). */
  onDecrementBelowMin: () => void
}

/**
 * Stepper with an editable field (F5): +/− change by one and can be pressed repeatedly;
 * a typed value is applied on Enter or blur; invalid input reverts; Esc cancels the edit.
 */
export function QuantityInput({
  value,
  label,
  decreaseLabel,
  increaseLabel,
  onChange,
  onDecrementBelowMin,
}: QuantityInputProps) {
  // `null` = not editing, show the committed value.
  const [draft, setDraft] = useState<string | null>(null)

  function commit() {
    if (draft === null) return
    const parsed = parseQuantity(draft)
    setDraft(null)
    if (parsed !== null && parsed !== value) onChange(parsed)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      event.preventDefault()
      commit()
    } else if (event.key === 'Escape' && draft !== null) {
      event.preventDefault() // cancel the edit without closing the drawer
      setDraft(null)
    }
  }

  return (
    <div className={styles.stepper}>
      <button
        type="button"
        className={styles.step}
        aria-label={decreaseLabel}
        onClick={() => (value <= MIN_QUANTITY ? onDecrementBelowMin() : onChange(value - 1))}
      >
        −
      </button>
      <input
        className={styles.field}
        inputMode="numeric"
        pattern="[0-9]*"
        maxLength={2}
        aria-label={label}
        value={draft ?? String(value)}
        onChange={(event) => setDraft(event.target.value)}
        onFocus={(event) => event.target.select()}
        onBlur={commit}
        onKeyDown={handleKeyDown}
      />
      <button
        type="button"
        className={styles.step}
        aria-label={increaseLabel}
        disabled={value >= MAX_QUANTITY}
        onClick={() => onChange(value + 1)}
      >
        +
      </button>
    </div>
  )
}
