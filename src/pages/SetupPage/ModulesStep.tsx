import { Card } from '@/components/ui/Card/Card'
import { ModuleSwitches } from '@/pages/editors/ModuleSwitches/ModuleSwitches'
import styles from './SetupPage.module.css'

export function ModulesStep() {
  return (
    <div className={styles.step}>
      <Card padding="inline">
        <div className={styles.switches}>
          <ModuleSwitches />
        </div>
      </Card>
      <p className={styles.note}>
        Übersicht, Todos, Räume und Personen sind immer dabei. Später schaltet ihr Bereiche in den
        Einstellungen an und aus, eure Einträge bleiben dabei erhalten.
      </p>
    </div>
  )
}
