import { use, type ReactNode } from 'react'
import { HeaderActions } from '@/components/shared/headerActions'
import { PageTitle } from '@/components/shared/PageTitle'
import type { LeadingAlign, LeadingPosition, NoteSize, TitleSize } from './PageHeader.variants'
import styles from './PageHeader.module.css'

type PageHeaderProps = {
  size?: TitleSize
  leading?: ReactNode
  leadingPosition?: LeadingPosition
  leadingAlign?: LeadingAlign
  note?: ReactNode
  noteSize?: NoteSize
  details?: ReactNode
  action?: ReactNode
  // The browser shows it as the page title, which takes only text
} & ({ title: string; name?: undefined } | { title: ReactNode; name: string })

export function PageHeader({
  title,
  name,
  size = 'large',
  leading,
  leadingPosition = 'beside',
  leadingAlign = 'start',
  note,
  noteSize = 'regular',
  details,
  action,
}: PageHeaderProps) {
  const layoutActions = use(HeaderActions)

  return (
    <header className={styles.header}>
      <PageTitle name={name ?? title} />
      <div
        className={styles.heading}
        data-leading-position={leadingPosition}
        data-leading-align={leadingAlign}
      >
        {leading}
        <div className={styles.body}>
          <div className={styles.text}>
            <h1 className={styles.title} data-size={size}>
              {title}
            </h1>
            {note !== undefined && (
              <p className={styles.note} data-size={noteSize}>
                {note}
              </p>
            )}
          </div>
          {details !== undefined && <div className={styles.details}>{details}</div>}
        </div>
      </div>
      {(action || layoutActions) && (
        <div className={styles.actions}>
          {action}
          {layoutActions}
        </div>
      )}
    </header>
  )
}
