import { useId } from 'react'
import { strings } from '../../strings'
import styles from './SearchBox.module.css'

interface SearchBoxProps {
  value: string
  onChange: (value: string) => void
  disabled?: boolean
}

export function SearchBox({ value, onChange, disabled }: SearchBoxProps) {
  const inputId = useId()

  return (
    <search className={styles.search}>
      <label htmlFor={inputId} className="visually-hidden">
        {strings.searchLabel}
      </label>
      <span className={styles.icon} aria-hidden="true">
        🔍
      </span>
      <input
        id={inputId}
        type="search"
        className={styles.input}
        placeholder={strings.searchPlaceholder}
        value={value}
        disabled={disabled}
        autoComplete="off"
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Escape') onChange('')
        }}
      />
    </search>
  )
}
