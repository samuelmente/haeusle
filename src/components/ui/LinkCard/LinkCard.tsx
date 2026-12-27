import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Icon } from '@/components/ui/Icon/Icon'
import { IconTile } from '@/components/ui/IconTile/IconTile'
import { NoticeDot } from '@/components/ui/NoticeDot/NoticeDot'
import type { DuotoneIconName, IconName, IconTone } from '@/components/ui/Icon/Icon.variants'
import type { LinkCardVariant } from './LinkCard.variants'
import styles from './LinkCard.module.css'

type Glyph =
  | { icon: IconName; tone?: never; variant: 'tile' }
  | { icon: DuotoneIconName; tone: IconTone; variant?: Exclude<LinkCardVariant, 'tile'> }

type LinkCardProps = Glyph & {
  title: string
  detail: ReactNode
  count?: number
  notice?: string
} & ({ to: string } | { onClick: () => void })

export function LinkCard(props: LinkCardProps) {
  const { title, detail, count, notice, variant = 'card' } = props
  const content = (
    <>
      <span className={styles.glyph}>
        <LinkCardGlyph glyph={props} />
        {notice && <NoticeDot label={notice} size="m" placement="corner" />}
      </span>
      <span className={styles.text}>
        <span className={styles.title}>{title}</span>
        {detail !== null && <span className={styles.detail}>{detail}</span>}
      </span>
      {count !== undefined && <span className={styles.count}>{count}</span>}
      {variant !== 'tile' && (
        <span className={styles.arrow}>
          <Icon name="caret-right" size="s" />
        </span>
      )}
    </>
  )

  if ('to' in props) {
    return (
      <Link to={props.to} className={styles.card} data-variant={variant}>
        {content}
      </Link>
    )
  }
  return (
    <button type="button" className={styles.card} data-variant={variant} onClick={props.onClick}>
      {content}
    </button>
  )
}

function LinkCardGlyph({ glyph }: { glyph: Glyph }) {
  if (glyph.tone === undefined) return <Icon name={glyph.icon} size="m" />
  return <IconTile icon={glyph.icon} tone={glyph.tone} />
}
