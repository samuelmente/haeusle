import { use } from 'react'
import { format, parseISO } from 'date-fns'
import { de } from 'date-fns/locale'
import { BinsCard } from '@/components/blocks/BinsCard/BinsCard'
import { BriefSheet } from '@/components/blocks/BriefSheet/BriefSheet'
import { CostsSummary } from '@/components/blocks/CostsSummary/CostsSummary'
import { ProjectRow } from '@/components/blocks/ProjectRow/ProjectRow'
import { TodoNote } from '@/components/blocks/TodoNote/TodoNote'
import { WhatsNewCard } from '@/components/blocks/WhatsNewCard/WhatsNewCard'
import { OpenNewSheet } from '@/components/shared/openNewSheet'
import { Button } from '@/components/ui/Button/Button'
import { Icon } from '@/components/ui/Icon/Icon'
import { LinkCard } from '@/components/ui/LinkCard/LinkCard'
import { PageHeader } from '@/components/ui/PageHeader/PageHeader'
import { Section } from '@/components/ui/Section/Section'
import { Page } from '@/components/ui/Page/Page'
import { useBins } from '@/data/bins'
import { useBrief } from '@/data/brief'
import { useCompanion, usePeople } from '@/data/people'
import { useProjects } from '@/data/projects'
import { useRecurringCosts } from '@/data/recurringCosts'
import { useRooms } from '@/data/rooms'
import { useModules } from '@/data/settings'
import { useShopping } from '@/data/shopping'
import { useTodos } from '@/data/todos'
import { useDeferredHere } from '@/data/elsewhere'
import { useBinsCard } from '@/hooks/useBinsCard'
import { useToday } from '@/hooks/useToday'
import { useWhatsNew } from '@/hooks/useWhatsNew'
import { calendarNotice } from '@/lib/bins/cardRows'
import { monthOf } from '@/lib/calendarDay'
import { monthCosts } from '@/lib/costs/month'
import { nextProjects } from '@/lib/projects/order'
import { projectRowView } from '@/lib/projects/rowView'
import { shoppingSummary } from '@/lib/shopping/summary'
import { topTodos } from '@/lib/todos/top'
import { TodoRows } from '@/pages/editors/TodoRows/TodoRows'
import styles from './HomePage.module.css'

export function HomePage() {
  const { todos } = useTodos()
  const { me } = usePeople()
  const rooms = useRooms()
  const { items: shoppingItems } = useShopping()
  const { bins, pickups, setDone } = useBins()
  const today = useToday()
  const { projects } = useProjects()
  const { costs } = useRecurringCosts()
  const { isOn } = useModules()
  const openNewSheet = use(OpenNewSheet)
  const day = parseISO(today)
  const top = topTodos(useDeferredHere(todos), me, today)
  const shopping = shoppingSummary(shoppingItems, today)
  const binsView = useBinsCard()
  const companion = useCompanion()
  const binsNotice = calendarNotice(bins, pickups, today)
  const next = nextProjects(projects)
  const fixedCosts = monthCosts(costs, monthOf(today))
  const backHere = { from: '/' }
  const brief = useBrief()
  const whatsNew = useWhatsNew()
  // One figure at a time: while a letter sits on the page, its figure is the one shown
  const briefSeated = brief !== null && !brief.view.onlyThanks

  return (
    <Page width="wide">
      <PageHeader
        name="Übersicht"
        note={format(day, 'EEEE, d. MMMM', { locale: de })}
        title={
          <span className={styles.month}>
            {format(day, 'MMMM', { locale: de })}{' '}
            <span className={styles.year}>{format(day, 'yyyy')}</span>
          </span>
        }
        action={
          <div className={styles.newEntry}>
            <Button variant="primary" size="small" onClick={() => openNewSheet(null)}>
              <Icon name="plus" size="s" />
              Neu anlegen
            </Button>
          </div>
        }
      />

      <div className={styles.layout}>
        <div className={styles.daily}>
          {whatsNew !== null && (
            <WhatsNewCard
              title={whatsNew.title}
              detail={whatsNew.detail}
              groups={whatsNew.groups}
              onDone={whatsNew.done}
            />
          )}

          {isOn('bins') &&
            (binsView.rows.length > 0 || binsView.next !== null || binsNotice !== null) && (
              <div className={styles.bins}>
                <BinsCard
                  rows={binsView.rows}
                  next={binsView.next}
                  to="/bins"
                  notice={
                    binsNotice === null
                      ? null
                      : {
                          text: binsNotice,
                          to: '/bins/import',
                          linkLabel: 'Kalender importieren',
                        }
                  }
                  companionPeeks={binsView.companionPeeks && !briefSeated}
                  companion={companion}
                  onToggle={(row, done) => setDone(row.kind, row.ids, done)}
                />
              </div>
            )}

          {isOn('shopping') && shopping !== null && (
            <LinkCard
              to="/shopping"
              icon="package"
              tone="active"
              title={shopping.title}
              detail={shopping.detail}
            />
          )}

          {brief !== null && (
            <BriefSheet
              // A new sender is a new letter, with its own arrival
              key={brief.from}
              brief={brief.view}
              companion={brief.companion}
              waiting={brief.waiting}
              back={brief.back}
              onClose={brief.close}
              onLater={brief.later}
              thanked={brief.thanked}
              onThank={brief.thank}
            />
          )}
        </div>

        <div className={styles.todos}>
          <Section
            title="Wichtigste Todos"
            spacing="small"
            action={
              <Button to="/todos" variant="ghost" size="small">
                Alle Todos
              </Button>
            }
          >
            <TodoNote variant="preview">
              {top.length === 0 && <p className={styles.empty}>Nichts offen.</p>}
              <TodoRows todos={top} variant="overview" state={backHere} />
            </TodoNote>
          </Section>
        </div>

        {isOn('projects') && next.length > 0 && (
          <div className={styles.next}>
            <Section
              title="Als Nächstes"
              spacing="small"
              action={
                <Button to="/projects" variant="ghost" size="small">
                  Alle
                </Button>
              }
            >
              <ul role="list">
                {next.map((project) => (
                  <ProjectRow
                    key={project.id}
                    {...projectRowView(project, { rooms, today })}
                    progress={null}
                    to={`/projects/${project.id}`}
                    state={backHere}
                  />
                ))}
              </ul>
            </Section>
          </div>
        )}

        {isOn('costs') && (fixedCosts.total > 0 || fixedCosts.change !== null) && (
          <div className={styles.costs}>
            <Section
              title="Fixkosten"
              spacing="small"
              action={
                <Button to="/costs" variant="ghost" size="small">
                  Alle
                </Button>
              }
            >
              <CostsSummary {...fixedCosts} />
            </Section>
          </div>
        )}

        {import.meta.env.DEV && (
          <div className={styles.dev}>
            <Section title="Entwicklung">
              <div className={styles.links}>
                <Button to="/dev/error" size="small">
                  Fehlerseite
                </Button>
                <Button to="/gibt-es-nicht" size="small">
                  Seite nicht gefunden
                </Button>
                <Button to="/dev/components" size="small">
                  Komponenten
                </Button>
              </div>
            </Section>
          </div>
        )}
      </div>
    </Page>
  )
}
