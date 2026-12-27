import { useState } from 'react'
import { useParams } from 'react-router'
import { ClaimTape } from '@/components/blocks/ClaimTape/ClaimTape'
import { PersonControl } from '@/components/blocks/PersonControl/PersonControl'
import { PriorityControl } from '@/components/blocks/PriorityControl/PriorityControl'
import { RelationField } from '@/components/blocks/RelationField/RelationField'
import { RescheduleDialog } from '@/components/blocks/RescheduleDialog/RescheduleDialog'
import { RoomChoice } from '@/components/blocks/RoomChoice/RoomChoice'
import { AddChip } from '@/components/ui/AddChip/AddChip'
import { Button } from '@/components/ui/Button/Button'
import { Checkbox } from '@/components/ui/Checkbox/Checkbox'
import { ChipGroup } from '@/components/ui/ChipGroup/ChipGroup'
import { DateChoice } from '@/components/ui/DateChoice/DateChoice'
import { DetailFooter } from '@/components/ui/DetailFooter/DetailFooter'
import { Icon } from '@/components/ui/Icon/Icon'
import { InlineTextField } from '@/components/ui/InlineTextField/InlineTextField'
import { MissingNotice } from '@/components/ui/MissingNotice/MissingNotice'
import { Page } from '@/components/ui/Page/Page'
import { PageHeader } from '@/components/ui/PageHeader/PageHeader'
import { SegmentedControl } from '@/components/ui/SegmentedControl/SegmentedControl'
import { usePeople } from '@/data/people'
import { relationChanges, useProjects } from '@/data/projects'
import { useRecurringTasks } from '@/data/recurringTasks'
import { useRescheduleQuestion } from '@/data/rescheduleQuestion'
import { useRooms } from '@/data/rooms'
import { useModules } from '@/data/settings'
import { todoLimits, useTodo, useTodos } from '@/data/todos'
import { useCameFrom } from '@/hooks/useCameFrom'
import { useToday } from '@/hooks/useToday'
import { addCalendarDays, calendarDayOrNull } from '@/lib/calendarDay'
import { placeName } from '@/lib/rooms'
import { todoClaim } from '@/lib/todos/claim'
import styles from './TodoDetailPage.module.css'

const noiseOptions = [
  { value: 'quiet', label: 'Nein' },
  { value: 'noisy', label: 'Ja', icon: <Icon name="headphones" size="s" /> },
] as const

export function TodoDetailPage() {
  const { id = '' } = useParams()
  // The route stays mounted when switching between todos
  return <TodoDetail key={id} id={id} />
}

function TodoDetail({ id }: { id: string }) {
  const { categories, categoryOf, addCategory, setCompleted, setClaimed, updateTodo, deleteTodo } =
    useTodos()
  const { people, me } = usePeople()
  const rooms = useRooms()
  const { projects } = useProjects()
  const { tasks } = useRecurringTasks()
  const { isOn } = useModules()
  const today = useToday()
  const rescheduleQuestion = useRescheduleQuestion(today)
  // The claim is saved with the tap, the tape stays until its animation is through
  const [taping, setTaping] = useState<'stick' | 'peel' | null>(null)
  const [askingReschedule, setAskingReschedule] = useState(false)
  const cameFrom = useCameFrom()
  const todo = useTodo(id)

  if (todo === null) return <MissingTodo />
  if (todo === undefined) return null

  const completed = todo.completed_at !== null
  const reschedule = rescheduleQuestion(todo)
  const claim = todoClaim(todo, me, people, today)
  const claimedByMe = claim?.by === 'self'
  const linkedTask = tasks.find((entry) => entry.id === todo.recurring_task)
  // While recurring is off, the todo shows like one without a task
  const task = isOn('recurring') ? linkedTask : undefined
  const place = placeName(rooms, todo.room)
  const projectRoom = projects.find((project) => project.id === todo.project)?.room ?? null
  const quickDates = [
    { label: 'Heute', date: today },
    { label: 'Morgen', date: addCalendarDays(today, 1) },
    { label: 'Nächste Woche', date: addCalendarDays(today, 7) },
  ]

  return (
    <Page>
      <PageHeader
        name={todo.title}
        size="medium"
        leading={
          <Checkbox
            checked={completed}
            onChange={(checked) => {
              if (checked && reschedule) setAskingReschedule(true)
              else setCompleted(todo.id, checked)
            }}
            label="Erledigt"
          />
        }
        title={
          <InlineTextField
            label="Titel"
            value={todo.title}
            maxLength={todoLimits.title}
            onCommit={(title) => updateTodo(todo.id, { title })}
          />
        }
        note={completed ? 'Erledigt' : 'Offen'}
      />
      <Button
        aria-pressed={claimedByMe}
        onClick={() => {
          if (taping) return
          setTaping(claimedByMe ? 'peel' : 'stick')
          setClaimed(todo.id, !claimedByMe)
        }}
      >
        {(claimedByMe || taping) && (
          // The tape text would change the button name, aria-pressed carries the state
          <span className={styles.claimTape} aria-hidden="true">
            <ClaimTape
              claim={{ by: 'self' }}
              entrance={taping === 'stick' ? 'stick' : 'none'}
              exit={taping === 'peel' ? 'peel' : 'none'}
              onStuck={() => setTaping(null)}
              onPeeled={() => setTaping(null)}
            />
          </span>
        )}
        Für heute vornehmen
      </Button>
      <PriorityControl
        label="Wie wichtig?"
        value={todo.priority}
        onChange={(priority) => updateTodo(todo.id, { priority })}
      />
      <SegmentedControl
        label="Laut?"
        options={noiseOptions}
        value={todo.noisy ? 'noisy' : 'quiet'}
        onChange={(noise) => updateTodo(todo.id, { noisy: noise === 'noisy' })}
      />
      <PersonControl
        label="Wer kümmert sich?"
        people={people}
        me={me}
        value={todo.assignee}
        onChange={(assignee) => updateTodo(todo.id, { assignee })}
      />
      <DateChoice
        label="Bis wann?"
        options={quickDates}
        none={{ label: 'Ohne Datum' }}
        date={todo.due_date}
        suggestion={today}
        fieldLabel="Datum"
        onChange={(date) => updateTodo(todo.id, { due_date: calendarDayOrNull(date) })}
      />
      {task ? (
        <RelationField
          kind="recurring"
          label="Gehört zu"
          place={place}
          task={{ title: task.title, icon: task.icon, to: `/recurring/${task.id}` }}
        />
      ) : (
        // The server refuses a project beside a task
        isOn('projects') &&
        todo.recurring_task === null && (
          <RelationField
            kind="project"
            label="Gehört zu"
            place={place}
            projects={projects}
            value={todo.project}
            onChange={(project) => updateTodo(todo.id, relationChanges(project))}
          />
        )
      )}
      {/* The server takes the room of the task or project */}
      {!linkedTask && projectRoom === null && (
        <RoomChoice
          label="Wo?"
          rooms={rooms}
          value={todo.room}
          onChange={(room) => updateTodo(todo.id, { room })}
        />
      )}
      <ChipGroup
        label="Kategorie"
        options={categories.map((category) => ({ value: category.id, label: category.name }))}
        none={{ label: 'Ohne Kategorie', onSelect: () => updateTodo(todo.id, { category: null }) }}
        value={categoryOf(todo)}
        onChange={(category) => updateTodo(todo.id, { category })}
        add={
          <AddChip
            label="Neu"
            fieldLabel="Neue Kategorie"
            maxLength={todoLimits.category}
            onAdd={(name) => updateTodo(todo.id, { category: addCategory(name) })}
          />
        }
        after={
          <div>
            <Button
              to="/settings/categories"
              state={{ from: `/todos/${todo.id}` }}
              variant="ghost"
              size="small"
            >
              Kategorien bearbeiten
            </Button>
          </div>
        }
      />
      <DetailFooter
        doneTo={cameFrom ?? '/todos'}
        name={todo.title}
        onDelete={() => deleteTodo(todo.id)}
      />
      {reschedule && (
        <RescheduleDialog
          open={askingReschedule}
          message={reschedule.message}
          detail={reschedule.detail}
          onAnswer={(answer) => {
            setAskingReschedule(false)
            if (answer === 'reschedule') reschedule.onReschedule()
            if (answer === 'check') setCompleted(todo.id, true)
          }}
        />
      )}
    </Page>
  )
}

function MissingTodo() {
  return (
    <MissingNotice
      title="Dieses Todo gibt es nicht"
      text="Es wurde gelöscht, oder der Link stimmt nicht."
      linkLabel="Zu den Todos"
      to="/todos"
    />
  )
}
