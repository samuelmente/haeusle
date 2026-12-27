import { Toast } from '@/components/ui/Toast/Toast'
import { dismissUpdate, loadUpdate, useUpdateOffered } from '@/data/appUpdate'
import { useSaveFailures } from '@/data/saveChange'
import { useModalOpen } from './useModalOpen'

export function NewVersionNotice() {
  const offered = useUpdateOffered()
  // Only one toast at a time, both carry the same view-transition-name
  const saveFailed = useSaveFailures() !== null
  return offered && !saveFailed && <NoticeBesideDialogs />
}

// Apart, so the page is only observed while there is something to show
function NoticeBesideDialogs() {
  // Over a modal dialog the toast would show but its buttons would be inert
  const modalOpen = useModalOpen()
  if (modalOpen) return null

  return (
    <Toast
      title="Neue Version"
      detail="Speichere vorher, was du gerade tippst."
      action={{ label: 'Neu laden', onClick: loadUpdate }}
      onClose={dismissUpdate}
    />
  )
}
