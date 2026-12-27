import { Card } from '@/components/ui/Card/Card'
import { Icon } from '@/components/ui/Icon/Icon'
import { ListRow } from '@/components/ui/ListRow/ListRow'
import { Section } from '@/components/ui/Section/Section'
import { useBackupReport } from '@/data/backup'
import { useServerReachable } from '@/data/connection'
import { useMinute } from '@/hooks/useMinute'
import { dataStatus } from '@/lib/backup'

export function DataRow() {
  const report = useBackupReport()
  const reachable = useServerReachable()
  const minute = useMinute()
  const { title, detail, warn } = dataStatus(report, new Date(minute), reachable)

  return (
    <Section title="Daten">
      <Card tone={warn ? 'active' : 'done'} padding="inline">
        <ListRow
          start={<Icon name={warn ? 'shield-warning' : 'shield-check'} size="l" />}
          title={title}
          to="/settings/data"
          details={[detail]}
          overflow="wrap"
          end={<Icon name="caret-right" size="s" />}
        />
      </Card>
    </Section>
  )
}
