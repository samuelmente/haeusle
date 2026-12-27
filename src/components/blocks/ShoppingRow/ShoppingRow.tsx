import type { Cents } from '@/lib/money'
import { useRef, type ComponentProps, type ReactNode } from 'react'
import { type Person, PersonAvatar } from '@/components/blocks/PersonAvatar/PersonAvatar'
import { Button } from '@/components/ui/Button/Button'
import { Checkbox } from '@/components/ui/Checkbox/Checkbox'
import { Emphasis } from '@/components/ui/Emphasis/Emphasis'
import { Icon } from '@/components/ui/Icon/Icon'
import { IconTile } from '@/components/ui/IconTile/IconTile'
import type { DuotoneIconName } from '@/components/ui/Icon/Icon.variants'
import { ListRow } from '@/components/ui/ListRow/ListRow'
import { MoneyAmount } from '@/components/blocks/MoneyAmount/MoneyAmount'
import { type OnSettling, useHeldCheck } from '@/components/shared/useHeldCheck'
import type { PaletteTone } from '@/styles/tones'
import styles from './ShoppingRow.module.css'

type ShoppingRowProps = {
  title: string
  to: string
  state?: ComponentProps<typeof ListRow>['state']
  // Its status has already changed, the page only keeps it in its place
  moved: boolean
  onAction: () => void
  onSettling: OnSettling
} & (
  | {
      status: 'to_buy'
      shop: { label: string; href: string | null } | null
      quantity: number
      room: string | null
      amount: Cents | null
      person: Person | null
    }
  | {
      status: 'ordered'
      delivery: { label: string; soon: boolean } | null
      trackingUrl: string | null
      amount: Cents | null
    }
  | {
      status: 'wish'
      icon: DuotoneIconName
      tone: PaletteTone
      room: string | null
      amount: Cents | null
    }
  | {
      status: 'arrived'
      room: string | null
    }
)

export function ShoppingRow(props: ShoppingRowProps) {
  const row = useRef<HTMLLIElement>(null)
  const { title, to, state, moved, onSettling } = props
  const onAction = () => {
    if (!moved) props.onAction()
  }
  const arrived = props.status === 'arrived'
  const hasCheckbox = arrived || props.status === 'to_buy'
  const { checked, check } = useHeldCheck(
    row,
    hasCheckbox && arrived !== moved,
    onAction,
    onSettling,
  )

  return (
    <ListRow
      ref={row}
      as="li"
      start={
        props.status === 'ordered' ? (
          <IconTile icon="package" tone="active" />
        ) : props.status === 'wish' ? (
          <IconTile icon={props.icon} tone={props.tone} />
        ) : (
          <Checkbox
            checked={checked}
            onChange={(next) => {
              if (!moved) check(next)
            }}
            label={title}
            edge="flush"
          />
        )
      }
      title={title}
      to={to}
      state={state}
      done={checked}
      details={detailParts(props)}
      amount={
        props.status === 'to_buy' && props.amount !== null ? (
          <MoneyAmount cents={props.amount} />
        ) : null
      }
      end={endPart(props, onAction)}
    />
  )
}

function endPart(props: ShoppingRowProps, onAction: () => void): ReactNode {
  switch (props.status) {
    case 'to_buy':
      return <PersonAvatar person={props.person} size="small" />
    case 'ordered':
      return (
        <Button size="small" onClick={onAction} aria-label={`${props.title} ist da`}>
          <Icon name="check" size="s" />
          Ist da
        </Button>
      )
    case 'wish':
      return (
        <Button size="small" onClick={onAction} aria-label={`${props.title} kaufen`}>
          <Icon name="plus" size="s" />
          Kaufen
        </Button>
      )
    case 'arrived':
      return null
  }
}

function detailParts(props: ShoppingRowProps): ReactNode[] {
  const parts: ReactNode[] = []
  switch (props.status) {
    case 'to_buy':
      if (props.shop?.href) {
        parts.push(
          <a
            key="shop"
            className={styles.link}
            href={props.shop.href}
            target="_blank"
            rel="noreferrer"
          >
            <span className={styles.linkText}>{props.shop.label}</span>
            <Icon name="arrow-square-out" size="s" />
          </a>,
        )
      } else if (props.shop) {
        parts.push(<span key="shop">{props.shop.label}</span>)
      }
      if (props.quantity > 1) parts.push(<span key="quantity">{props.quantity} Stück</span>)
      if (props.room) parts.push(<span key="room">{props.room}</span>)
      break
    case 'ordered':
      if (props.delivery) {
        parts.push(
          <Emphasis key="delivery" tone={props.delivery.soon ? 'soon' : null}>
            {props.delivery.label}
          </Emphasis>,
        )
      }
      if (props.trackingUrl) {
        parts.push(
          <a
            key="tracking"
            className={styles.link}
            href={props.trackingUrl}
            target="_blank"
            rel="noreferrer"
          >
            <span className={styles.linkText}>Sendung</span>
          </a>,
        )
      }
      if (props.amount !== null) parts.push(<MoneyAmount key="amount" cents={props.amount} />)
      break
    case 'wish':
      if (props.room) parts.push(<span key="room">{props.room}</span>)
      if (props.amount !== null) {
        parts.push(
          <span key="amount">
            ca. <MoneyAmount cents={props.amount} precision="euro" />
          </span>,
        )
      }
      break
    case 'arrived':
      if (props.room) parts.push(<span key="room">{props.room}</span>)
      break
  }
  return parts
}
