import { useId, type ReactNode } from 'react'
import type { SectionAlign, SectionHead, SectionSpacing } from './Section.variants'
import styles from './Section.module.css'

type SectionProps = {
  title: string
  note?: string
  action?: ReactNode
  align?: SectionAlign
  spacing?: SectionSpacing
  head?: SectionHead
  children: ReactNode
}

export function Section({
  title,
  note,
  action,
  align = 'stretch',
  spacing = 'regular',
  head = 'baseline',
  children,
}: SectionProps) {
  const titleId = useId()
  const heading = (
    <h2 id={titleId} className={styles.title}>
      {title}
    </h2>
  )

  return (
    <section
      className={styles.section}
      data-align={align}
      data-spacing={spacing}
      data-head={head}
      aria-labelledby={titleId}
    >
      <div className={styles.head}>
        {note === undefined ? (
          heading
        ) : (
          <div className={styles.heading}>
            {heading}
            <p className={styles.note}>{note}</p>
          </div>
        )}
        {action !== undefined && <div className={styles.action}>{action}</div>}
      </div>
      {children}
    </section>
  )
}
