import { useLocation } from 'react-router'
import { NotFoundScene } from '@/components/blocks/NotFoundScene/NotFoundScene'
import { useCompanion } from '@/data/people'
import { Page } from '@/components/ui/Page/Page'
import { PageHeader } from '@/components/ui/PageHeader/PageHeader'

export function NotFoundPage() {
  const { pathname } = useLocation()
  const companion = useCompanion()

  return (
    <Page>
      <PageHeader title="Hier ist nichts" note="Fehler 404" />
      <NotFoundScene reason="missing" path={pathname} companion={companion} />
    </Page>
  )
}
