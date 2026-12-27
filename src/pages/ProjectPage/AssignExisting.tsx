import { useRef, type ComponentProps } from 'react'
import { AssignSheet } from '@/components/blocks/AssignSheet/AssignSheet'
import { Button } from '@/components/ui/Button/Button'
import { Icon } from '@/components/ui/Icon/Icon'
import type { SheetOpenHandle } from '@/components/ui/Sheet/Sheet'
import styles from './ProjectPage.module.css'

export function AssignExisting(props: Omit<ComponentProps<typeof AssignSheet>, 'ref'>) {
  const sheet = useRef<SheetOpenHandle>(null)
  return (
    <>
      {props.entries.length > 0 && (
        <Button variant="ghost" onClick={() => sheet.current?.open()}>
          <span className={styles.lead}>
            <Icon name="list-checks" size="s" />
          </span>
          <span className={styles.label}>Vorhandene zuordnen</span>
        </Button>
      )}
      <AssignSheet ref={sheet} {...props} />
    </>
  )
}
