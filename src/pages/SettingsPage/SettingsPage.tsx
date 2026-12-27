import { Page } from '@/components/ui/Page/Page'
import { PageHeader } from '@/components/ui/PageHeader/PageHeader'
import { AccountSection } from './AccountSection'
import { DataRow } from './DataRow'
import { HouseSection } from './HouseSection'
import { PersonalSection } from './PersonalSection'
import { ProfileRow } from './ProfileRow'
import { UpdateSection } from './UpdateSection'

export function SettingsPage() {
  return (
    <Page>
      <PageHeader title="Einstellungen" />
      <UpdateSection />
      <ProfileRow />
      <PersonalSection />
      <HouseSection />
      <DataRow />
      <AccountSection />
    </Page>
  )
}
