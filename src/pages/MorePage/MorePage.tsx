import type { ReactNode } from 'react'
import { Emphasis } from '@/components/ui/Emphasis/Emphasis'
import { LinkCard } from '@/components/ui/LinkCard/LinkCard'
import { Page } from '@/components/ui/Page/Page'
import { PageHeader } from '@/components/ui/PageHeader/PageHeader'
import { MoneyAmount } from '@/components/blocks/MoneyAmount/MoneyAmount'
import { moduleGroups, moduleLooks } from '@/pages/moduleLooks'
import { Section } from '@/components/ui/Section/Section'
import { useProjects } from '@/data/projects'
import { useModules, useUpdate } from '@/data/settings'
import { UPDATE_NOTICE } from '@/lib/update'
import { useRecurringCosts } from '@/data/recurringCosts'
import { useRecurringTasks } from '@/data/recurringTasks'
import { useShopping } from '@/data/shopping'
import { useTodos } from '@/data/todos'
import { useBinsCard } from '@/hooks/useBinsCard'
import { useToday } from '@/hooks/useToday'
import { binsStatus } from '@/lib/bins/status'
import { noticeReminder } from '@/lib/costs/contract'
import { costGroups } from '@/lib/costs/overview'
import { projectsSummary } from '@/lib/projects/summary'
import { upcoming } from '@/lib/recurring/upcoming'
import type { ModuleKey } from '@/lib/modules'
import { toBuyLabel } from '@/lib/shopping/summary'

export function MorePage() {
  const { items } = useShopping()
  const binsLine = binsStatus(useBinsCard())
  const { tasks } = useRecurringTasks()
  const { todos } = useTodos()
  const { projects } = useProjects()
  const { costs } = useRecurringCosts()
  const today = useToday()
  const upcomingCount = upcoming(tasks, todos, today).length
  const reminder = noticeReminder(costs, today)
  const { isOn } = useModules()
  const update = useUpdate()
  const details: Record<ModuleKey, ReactNode> = {
    shopping: toBuyLabel(items),
    recurring:
      upcomingCount === 0
        ? 'Nichts in den nächsten 30 Tagen'
        : `${upcomingCount} in den nächsten 30 Tagen`,
    bins: <Emphasis tone={binsLine.urgent ? 'notice' : null}>{binsLine.label}</Emphasis>,
    projects: projectsSummary(projects),
    costs:
      reminder === null ? (
        <>
          <MoneyAmount cents={costGroups(costs, today).monthly} precision="euro" /> im Monat
        </>
      ) : (
        <Emphasis tone={reminder.soon ? 'notice' : null}>{reminder.text}</Emphasis>
      ),
  }

  return (
    <Page>
      <PageHeader title="Mehr" note="Alles, was nicht in der Leiste steht" />
      {moduleGroups.map(
        (group) =>
          group.modules.some(isOn) && (
            <Section key={group.title} title={group.title}>
              <div>
                {group.modules.filter(isOn).map((key) => (
                  <LinkCard
                    key={key}
                    to={`/${key}`}
                    icon={moduleLooks[key].icon}
                    tone="idle"
                    title={moduleLooks[key].label}
                    detail={details[key]}
                    variant="row"
                  />
                ))}
              </div>
            </Section>
          ),
      )}
      <Section title="App">
        <div>
          <LinkCard
            to="/settings"
            icon="gear"
            tone="idle"
            title="Einstellungen"
            detail={
              update === null ? (
                'Profil, Darstellung, Mitteilungen'
              ) : (
                <Emphasis tone="notice">Häusle {update.version} ist da</Emphasis>
              )
            }
            notice={update === null ? undefined : UPDATE_NOTICE}
            variant="row"
          />
        </div>
      </Section>
    </Page>
  )
}
