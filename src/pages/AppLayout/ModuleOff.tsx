import { NotFoundScene } from '@/components/blocks/NotFoundScene/NotFoundScene'
import { moduleLooks } from '@/pages/moduleLooks'
import { Page } from '@/components/ui/Page/Page'
import { PageHeader } from '@/components/ui/PageHeader/PageHeader'
import { useCompanion } from '@/data/people'
import type { ModuleKey } from '@/lib/modules'

export function ModuleOff({ module }: { module: ModuleKey }) {
  const companion = useCompanion()

  return (
    <Page>
      <PageHeader title={`${moduleLooks[module].label} ist aus`} note="Bereich aus" />
      <NotFoundScene reason="off" companion={companion} />
    </Page>
  )
}
