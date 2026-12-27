import { useEffect, useId, useRef, useState } from 'react'
import { Button } from '@/components/ui/Button/Button'
import styles from './ConfirmDialog.module.css'

type ConfirmDialogProps = {
  open: boolean
  message: string
  detail?: string
  confirmLabel: string
  // The dialog closes on its own. The parent still has to reset open in every callback
  alternative?: { label: string; onChoose: () => void }
  // Without it the dialog only informs, its one button carries confirmLabel and cancels
  onConfirm?: () => void
  onCancel: () => void
}

export function ConfirmDialog({
  open,
  message,
  detail,
  confirmLabel,
  alternative,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const messageId = useId()
  const detailId = useId()
  const question = { message, detail, confirmLabel }
  // The parent may drop its text on closing, the dialog still shows it while it fades out
  const [kept, setKept] = useState(question)
  const shown = open ? question : kept
  if (
    shown.message !== kept.message ||
    shown.detail !== kept.detail ||
    shown.confirmLabel !== kept.confirmLabel
  ) {
    setKept(shown)
  }

  useEffect(() => {
    const node = dialog.current
    if (!node) return
    if (open && !node.open) {
      // returnValue outlives the close. Without a reset, Escape repeats the last answer
      node.returnValue = ''
      node.showModal()
    } else if (!open && node.open) {
      node.close()
    }
  }, [open])

  const cancel = (
    <Button type="submit" value="cancel" size="small">
      Abbrechen
    </Button>
  )
  const confirm = (
    <Button type="submit" value="confirm" variant="primary" size="small">
      {shown.confirmLabel}
    </Button>
  )

  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-labelledby={messageId}
      aria-describedby={shown.detail === undefined ? undefined : detailId}
      onClose={(event) => {
        const answer = event.currentTarget.returnValue
        if (answer === 'confirm') onConfirm?.()
        else if (answer === 'alternative' && alternative) alternative.onChoose()
        else onCancel()
      }}
    >
      {/* showModal focuses the first focusable, and Safari shows a button focused that way */}
      <p id={messageId} className={styles.message} tabIndex={-1}>
        {shown.message}
      </p>
      {shown.detail !== undefined && (
        <p id={detailId} className={styles.detail}>
          {shown.detail}
        </p>
      )}
      <form method="dialog" className={styles.actions} data-layout={alternative ? 'stack' : 'row'}>
        {alternative ? (
          <>
            {confirm}
            <Button type="submit" value="alternative" size="small">
              {alternative.label}
            </Button>
            {cancel}
          </>
        ) : onConfirm === undefined ? (
          <Button type="submit" value="cancel" variant="primary" size="small">
            {shown.confirmLabel}
          </Button>
        ) : (
          <>
            {cancel}
            {confirm}
          </>
        )}
      </form>
    </dialog>
  )
}
