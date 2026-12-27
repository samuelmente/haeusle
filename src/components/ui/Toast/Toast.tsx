import { useRef } from 'react'
import { useAnnouncement } from '@/components/shared/useAnnouncement'
import { Button } from '@/components/ui/Button/Button'
import { Icon } from '@/components/ui/Icon/Icon'
import styles from './Toast.module.css'

type ToastProps = {
  title: string
  detail: string | null
  action?: { label: string; onClick: () => void }
  onClose: () => void
}

export function Toast({ title, detail, action, onClose }: ToastProps) {
  const cameFrom = useRef<HTMLElement>(null)
  const message = detail === null ? title : `${title}: ${detail}`
  // The toast takes no focus, so nothing else tells of the button
  useAnnouncement(action === undefined ? message : `${message} Aktion verfügbar`)

  return (
    <section
      ref={(element) => element?.showPopover()}
      popover="manual"
      aria-label={title}
      className={styles.toast}
      onFocus={({ currentTarget, relatedTarget }) => {
        // Moving between its own buttons keeps where the focus came from
        if (relatedTarget instanceof Node && currentTarget.contains(relatedTarget)) return
        cameFrom.current = relatedTarget instanceof HTMLElement ? relatedTarget : null
      }}
    >
      <div className={styles.content}>
        <div className={styles.text}>
          <p className={styles.title}>{title}</p>
          {detail !== null && <p>{detail}</p>}
          {action !== undefined && (
            <div className={styles.action}>
              <Button size="small" onClick={action.onClick}>
                {action.label}
              </Button>
            </div>
          )}
        </div>
        <Button
          size="icon"
          aria-label="Schließen"
          onClick={() => {
            // A manual popover does not give the focus back by itself
            cameFrom.current?.focus()
            onClose()
          }}
        >
          <Icon name="x" />
        </Button>
      </div>
    </section>
  )
}
