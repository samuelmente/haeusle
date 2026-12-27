import { ConfirmDialog } from '@/components/ui/ConfirmDialog/ConfirmDialog'
import type { RescheduleAnswer } from '@/components/shared/useAskingCheck'

type RescheduleDialogProps = {
  open: boolean
  message: string
  detail: string
  onAnswer: (answer: RescheduleAnswer) => void
}

export function RescheduleDialog({ open, message, detail, onAnswer }: RescheduleDialogProps) {
  return (
    <ConfirmDialog
      open={open}
      message={message}
      detail={detail}
      confirmLabel="Ab heute verschieben"
      alternative={{ label: 'Nur abhaken', onChoose: () => onAnswer('check') }}
      onConfirm={() => onAnswer('reschedule')}
      onCancel={() => onAnswer('cancel')}
    />
  )
}
