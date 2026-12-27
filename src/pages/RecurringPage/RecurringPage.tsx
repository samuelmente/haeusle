import { useState, ViewTransition } from 'react'
import { RecurringPlanRow } from '@/components/blocks/RecurringPlanRow/RecurringPlanRow'
import { RecurringRow } from '@/components/blocks/RecurringRow/RecurringRow'
import { Button } from '@/components/ui/Button/Button'
import { Icon } from '@/components/ui/Icon/Icon'
import { KeyFigures } from '@/components/ui/KeyFigures/KeyFigures'
import { MoneyAmount } from '@/components/blocks/MoneyAmount/MoneyAmount'
import { Page } from '@/components/ui/Page/Page'
import { PageHeader } from '@/components/ui/PageHeader/PageHeader'
import { RollingNumber } from '@/components/ui/RollingNumber/RollingNumber'
import { Section } from '@/components/ui/Section/Section'
import { SegmentedControl } from '@/components/ui/SegmentedControl/SegmentedControl'
import { usePeople } from '@/data/people'
import { useRecurringCosts } from '@/data/recurringCosts'
import { useRecurringTasks } from '@/data/recurringTasks'
import { useRescheduleQuestion } from '@/data/rescheduleQuestion'
import { useRooms } from '@/data/rooms'
import { useTodos } from '@/data/todos'
import { holdPlaces, useDeferredHere } from '@/data/elsewhere'
import { useToday } from '@/hooks/useToday'
import { taskCost, yearlyCost } from '@/lib/recurring/cost'
import { intervalLabel, leadLabel, monthBarLabel } from '@/lib/recurring/labels'
import { monthBar } from '@/lib/recurring/monthBar'
import { planRows } from '@/lib/recurring/planRows'
import { upcoming } from '@/lib/recurring/upcoming'
import { roomName } from '@/lib/rooms'
import { dueLabel } from '@/lib/todos/dueLabel'
import rowStyles from '@/styles/rows.module.css'
import styles from './RecurringPage.module.css'

export function RecurringPage() {
  const { tasks, setPaused, checkPlanDate } = useRecurringTasks()
  const { todos, setCompleted } = useTodos()
  const { costs } = useRecurringCosts()
  const { people } = usePeople()
  const rooms = useRooms()
  const today = useToday()
  const rescheduleQuestion = useRescheduleQuestion(today)
  // The cache updates outside a transition. Deferred, own changes glide instead of jumping
  const deferredTasks = useDeferredHere(tasks)
  const deferredTodos = useDeferredHere(todos)
  const rows = upcoming(deferredTasks, deferredTodos, today)
  const upcomingCount = upcoming(tasks, todos, today).length
  const [sortBy, setSortBy] = useState<'date' | 'room'>('date')

  return (
    <Page>
      <PageHeader title="Wiederkehrend" note="Was regelmäßig ansteht" />

      <KeyFigures
        figures={[
          {
            label: 'Aktiv',
            value: <RollingNumber value={tasks.filter((task) => !task.paused).length} />,
          },
          { label: 'In 30 Tagen', value: <RollingNumber value={upcomingCount} /> },
          {
            label: 'Kosten im Jahr',
            value: <MoneyAmount cents={yearlyCost(tasks, costs, today)} precision="euro" />,
          },
        ]}
      />

      <Section title="Steht an">
        {rows.length === 0 ? (
          <p className={rowStyles.empty}>Nichts in den nächsten 30 Tagen.</p>
        ) : (
          <ul role="list">
            {rows.map(({ task, todo, date }) => (
              // Keyed by date: the next plan date of the same task is a new row
              <ViewTransition key={`${task.id}-${date}`} name={`recurring-${task.id}-${date}`}>
                <RecurringRow
                  title={todo?.title ?? task.title}
                  moved={
                    todo
                      ? todos.some((entry) => entry.id === todo.id && entry.completed_at !== null)
                      : tasks.some(
                          (entry) =>
                            entry.id === task.id &&
                            entry.planned_until !== null &&
                            entry.planned_until >= date,
                        )
                  }
                  due={dueLabel(date, today)}
                  room={roomName(rooms, task.room)}
                  person={people.find((person) => person.id === (todo ?? task).assignee) ?? null}
                  to={todo && `/todos/${todo.id}`}
                  onCheck={() => {
                    if (todo) setCompleted(todo.id, true)
                    else checkPlanDate(task, date)
                  }}
                  onSettling={holdPlaces}
                  reschedule={todo && rescheduleQuestion(todo)}
                />
              </ViewTransition>
            ))}
          </ul>
        )}
      </Section>

      <Section title="Plan" action={<span className={styles.range}>Nächste 12 Monate</span>}>
        {tasks.length === 0 ? (
          <p className={rowStyles.empty}>Noch keine wiederkehrenden Aufgaben.</p>
        ) : (
          <>
            <SegmentedControl
              label="Sortierung"
              legend="hidden"
              options={[
                { value: 'date', label: 'Nach Termin' },
                { value: 'room', label: 'Nach Raum' },
              ]}
              value={sortBy}
              onChange={setSortBy}
            />
            <ul role="list">
              {planRows(deferredTasks, deferredTodos, today, sortBy, rooms).map(
                ({ task, todo, date }) => {
                  const months = monthBar(task, todo, today)
                  return (
                    <ViewTransition key={task.id} name={`plan-${task.id}`}>
                      <RecurringPlanRow
                        title={task.title}
                        icon={task.icon}
                        tone={task.tone}
                        paused={task.paused}
                        due={dueLabel(date, today)}
                        room={roomName(rooms, task.room)}
                        months={months}
                        monthsLabel={monthBarLabel(months)}
                        interval={intervalLabel(task.interval_months)}
                        lead={leadLabel(task.lead_days)}
                        assignee={
                          people.find((person) => person.id === task.assignee)?.name ?? 'Alle'
                        }
                        cost={taskCost(task, costs, today)}
                        anchorDate={task.anchor_date}
                        nextDate={date}
                        note={task.note}
                        to={`/recurring/${task.id}`}
                        onPauseChange={(paused) => setPaused(task.id, paused)}
                      />
                    </ViewTransition>
                  )
                },
              )}
            </ul>
          </>
        )}
      </Section>

      <Button to="/recurring/new">
        <Icon name="plus" />
        Wiederkehrende Aufgabe anlegen
      </Button>
    </Page>
  )
}
