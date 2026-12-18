import type { ComponentPropsWithRef } from 'react'
import styles from './Button.module.css'

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost'

interface ButtonProps extends ComponentPropsWithRef<'button'> {
  variant?: Variant
  block?: boolean
}

/** Shared button: always `type="button"` unless told otherwise, so it never submits a form by accident. */
export function Button({ variant = 'primary', block = false, className, type = 'button', ...rest }: ButtonProps) {
  const classes = [styles.button, styles[variant], block && styles.block, className].filter(Boolean).join(' ')
  return <button type={type} className={classes} {...rest} />
}
