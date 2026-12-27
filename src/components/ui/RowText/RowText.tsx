import type { ComponentProps, ReactNode } from 'react'
import { Link } from 'react-router'
import type { RowTextOverflow, RowTextReach } from './RowText.variants'
import styles from './RowText.module.css'

type RowTextProps = {
  title: string
  to: string | null
  state?: ComponentProps<typeof Link>['state']
  done: boolean
  details: readonly ReactNode[]
  reach?: RowTextReach
  overflow?: RowTextOverflow
}

// The title's tap area needs position: relative on the surrounding column, with reach row on the row
export function RowText({
  title,
  to,
  state,
  done,
  details,
  reach = 'title',
  overflow = 'clip',
}: RowTextProps) {
  const parts = details.filter((part) => part !== null)
  const text = <span className={styles.titleText}>{title}</span>

  return (
    <>
      {to === null ? (
        <span className={styles.title} data-done={done} data-overflow={overflow}>
          {text}
        </span>
      ) : (
        <Link
          to={to}
          state={state}
          className={styles.title}
          data-link="quiet"
          data-done={done}
          data-reach={reach}
          data-overflow={overflow}
        >
          {text}
        </Link>
      )}
      {parts.length > 0 && (
        <span className={styles.details} data-overflow={overflow}>
          {parts}
        </span>
      )}
    </>
  )
}
