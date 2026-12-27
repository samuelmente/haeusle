import { Page } from '@/components/ui/Page/Page'
import { PageHeader } from '@/components/ui/PageHeader/PageHeader'
import { PeopleEditor } from '@/pages/editors/PeopleEditor/PeopleEditor'

export function PeoplePage() {
  return (
    <Page>
      <PageHeader title="Personen" />
      <PeopleEditor />
    </Page>
  )
}
