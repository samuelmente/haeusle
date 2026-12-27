import { Icon } from '@/components/ui/Icon/Icon'
import type { DuotoneIconName, IconTone } from '@/components/ui/Icon/Icon.variants'
import styles from './IconTile.module.css'

type IconTileProps = { icon: DuotoneIconName; tone: IconTone }

export function IconTile({ icon, tone }: IconTileProps) {
  return (
    <span className={styles.tile}>
      <Icon name={icon} weight="duotone" tone={tone} size="l" />
    </span>
  )
}
