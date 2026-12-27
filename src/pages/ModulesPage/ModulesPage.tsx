import { Page } from '@/components/ui/Page/Page'
import { PageHeader } from '@/components/ui/PageHeader/PageHeader'
import { ModuleSwitches } from '@/pages/editors/ModuleSwitches/ModuleSwitches'

export function ModulesPage() {
  return (
    <Page>
      <PageHeader
        title="Bereiche"
        note="Gilt für alle im Haus. Abgeschaltet fehlt ein Bereich in Leiste, Übersicht und Mitteilungen, eure Einträge bleiben."
        noteSize="small"
      />
      <ModuleSwitches />
    </Page>
  )
}
