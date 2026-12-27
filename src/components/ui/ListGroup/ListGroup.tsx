import { useId, useState, type ReactNode } from 'react'
import { Icon } from '@/components/ui/Icon/Icon'
import { LoadMore } from '@/components/ui/LoadMore/LoadMore'
import { RollingNumber } from '@/components/ui/RollingNumber/RollingNumber'
import type { PaletteTone } from '@/styles/tones'
import type { ListGroupFold } from './ListGroup.variants'
import styles from './ListGroup.module.css'

type ListGroupProps = {
  title: string
  count: number
  tone?: Extract<PaletteTone, 'brick'>
  aside?: ReactNode
  fold?: ListGroupFold
  // Resolves to whether there is more to load
  older?: { label: string; onLoad: () => Promise<boolean> }
  children: ReactNode | ((more: ReactNode) => ReactNode)
}

export function ListGroup({
  title,
  count,
  tone,
  aside,
  fold = 'none',
  older,
  children,
}: ListGroupProps) {
  const [open, setOpen] = useState(false)
  const [allLoaded, setAllLoaded] = useState(false)
  const headingId = useId()
  const contentId = useId()
  const heading = (
    <>
      {title} · <RollingNumber value={count} />
    </>
  )
  const folded = fold === 'folded'
  const more =
    older !== undefined && !allLoaded ? (
      <LoadMore label={older.label} onLoad={async () => setAllLoaded(!(await older.onLoad()))} />
    ) : null
  const content =
    typeof children === 'function' ? (
      children(more)
    ) : (
      <>
        {children}
        {more}
      </>
    )

  if (older !== undefined && count === 0 && allLoaded) return null

  return (
    <section className={styles.group} data-tone={tone} data-fold={fold} aria-labelledby={headingId}>
      <div className={styles.header}>
        <h2 className={styles.heading} id={headingId}>
          {folded ? (
            <button
              type="button"
              className={styles.toggle}
              aria-expanded={open}
              aria-controls={contentId}
              onClick={() => setOpen((wasOpen) => !wasOpen)}
            >
              <Icon name="caret-right" size="s" />
              <span>{heading}</span>
            </button>
          ) : (
            heading
          )}
        </h2>
        {aside !== undefined && <div className={styles.aside}>{aside}</div>}
      </div>
      {folded ? (
        <div id={contentId} className={styles.content} hidden={!open}>
          {content}
        </div>
      ) : (
        content
      )}
    </section>
  )
}
