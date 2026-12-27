import type { PaletteTone } from '@/styles/tones'
import type { AvatarSize } from './Avatar.variants'
import styles from './Avatar.module.css'

type AvatarProps = (
  | { variant: 'person'; initials: string; tone: PaletteTone; label: string }
  | { variant: 'empty'; label: string }
) & { size?: AvatarSize }

export function Avatar(props: AvatarProps) {
  const size = props.size ?? 'regular'

  if (props.variant === 'empty') {
    return (
      <span
        className={styles.avatar}
        data-variant="empty"
        data-size={size}
        role="img"
        aria-label={props.label}
      />
    )
  }

  return (
    <span
      className={styles.avatar}
      data-variant="person"
      data-size={size}
      data-tone={props.tone}
      role="img"
      aria-label={props.label}
    >
      {props.initials}
    </span>
  )
}
