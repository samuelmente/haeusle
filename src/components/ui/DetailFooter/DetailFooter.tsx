import { startTransition, useState } from 'react'
import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/Button/Button'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog/ConfirmDialog'
import styles from './DetailFooter.module.css'

type DetailFooterProps = {
  // Replaces the history entry, otherwise repeated adds pile up in the history
  doneTo: string
  name: string
  detail?: string
  confirmLabel?: string
  alternative?: { label: string; onChoose: () => void }
  onDelete: () => void
}

// An open field saves too: the tap on the button blurs it
export function DetailFooter({
  doneTo,
  name,
  detail,
  confirmLabel = 'Löschen',
  alternative,
  onDelete,
}: DetailFooterProps) {
  const [confirming, setConfirming] = useState(false)
  const navigate = useNavigate()

  const leave = (change: () => void) => {
    setConfirming(false)
    // A single transition, or the page would briefly show the missing entry before leaving
    startTransition(() => {
      change()
      void navigate(doneTo, { replace: true })
    })
  }

  return (
    <div className={styles.footer}>
      <Button variant="danger" onClick={() => setConfirming(true)}>
        Löschen
      </Button>
      <Button to={doneTo} replace>
        Fertig
      </Button>
      <ConfirmDialog
        open={confirming}
        message={`„${name}“ löschen?`}
        detail={detail}
        confirmLabel={confirmLabel}
        alternative={
          alternative && { label: alternative.label, onChoose: () => leave(alternative.onChoose) }
        }
        onConfirm={() => leave(onDelete)}
        onCancel={() => setConfirming(false)}
      />
    </div>
  )
}
