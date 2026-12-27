import { useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { CostChoice } from '@/components/blocks/CostChoice/CostChoice'
import { PersonControl } from '@/components/blocks/PersonControl/PersonControl'
import { PriorityControl } from '@/components/blocks/PriorityControl/PriorityControl'
import {
  RecurringPlanFields,
  type RecurringPlan,
} from '@/components/blocks/RecurringPlanFields/RecurringPlanFields'
import { RecurringPlanSheet } from '@/components/blocks/RecurringPlanSheet/RecurringPlanSheet'
import { RoomChoice } from '@/components/blocks/RoomChoice/RoomChoice'
import { showWrong } from '@/components/shared/showWrong'
import { useRejectedFields } from '@/components/shared/useRejectedFields'
import { Button } from '@/components/ui/Button/Button'
import { DetailFooter } from '@/components/ui/DetailFooter/DetailFooter'
import { iconLabels } from '@/components/ui/Icon/Icon.variants'
import { IconChoice } from '@/components/ui/IconChoice/IconChoice'
import { MissingNotice } from '@/components/ui/MissingNotice/MissingNotice'
import { Page } from '@/components/ui/Page/Page'
import { PageHeader } from '@/components/ui/PageHeader/PageHeader'
import type { SheetOpenHandle } from '@/components/ui/Sheet/Sheet'
import { TextField } from '@/components/ui/TextField/TextField'
import { ToneChoice } from '@/components/ui/ToneChoice/ToneChoice'
import { usePeople } from '@/data/people'
import { useRecurringCosts } from '@/data/recurringCosts'
import {
  recurringTaskIcons,
  recurringTaskLimits,
  useRecurringTasks,
  type RecurringTask,
  type RecurringTaskFields,
} from '@/data/recurringTasks'
import { useRooms } from '@/data/rooms'
import { useModules } from '@/data/settings'
import { useTodos } from '@/data/todos'
import { useToday } from '@/hooks/useToday'
import { longDay } from '@/lib/calendarDay'
import { taskChange, taskForm } from '@/lib/recurring/edit'
import { readTaskForm, type TaskForm, type TaskFormField } from '@/lib/recurring/form'
import { intervalLabel, leadLabel } from '@/lib/recurring/labels'
import { openTodo } from '@/lib/recurring/openTodo'
import styles from './RecurringTaskPage.module.css'

const problems = {
  title: 'Einen Titel eintragen.',
  cost: 'Den Betrag wie 8,50 eintragen.',
} satisfies Record<Exclude<TaskFormField, keyof RecurringPlan>, string>

const icons = recurringTaskIcons.map((name) => ({ name, label: iconLabels[name] }))

const doneTo = '/recurring'

export function RecurringTaskPage() {
  const { id } = useParams()
  const { tasks } = useRecurringTasks()
  if (id === undefined) return <RecurringTaskForm task={null} />
  const task = tasks.find((candidate) => candidate.id === id)
  if (!task) {
    return (
      <MissingNotice
        title="Diese Aufgabe gibt es nicht"
        text="Sie wurde gelöscht, oder der Link stimmt nicht."
        linkLabel="Zu Wiederkehrend"
        to={doneTo}
      />
    )
  }
  // The route stays mounted when switching between tasks
  return <RecurringTaskForm key={id} task={task} />
}

type TaskChoices = Pick<
  RecurringTaskFields,
  'priority' | 'assignee' | 'room' | 'icon' | 'tone' | 'recurring_cost'
>

// A new task is checked as a whole on Anlegen, a saved one saves each field on its own and the plan in its sheet
function RecurringTaskForm({ task }: { task: RecurringTask | null }) {
  const { addTask, updateTask, deleteTask } = useRecurringTasks()
  const { todos } = useTodos()
  const { costs } = useRecurringCosts()
  const costsOn = useModules().isOn('costs')
  const { people, me } = usePeople()
  const rooms = useRooms()
  const today = useToday()
  const navigate = useNavigate()
  const plan = useRef<SheetOpenHandle>(null)
  const [draft, setDraft] = useState<TaskForm>({
    title: '',
    interval: '12',
    lead: '7',
    cost: '',
    note: '',
    anchor_date: null,
  })
  const [draftChoices, setDraftChoices] = useState<TaskChoices>({
    priority: 'medium',
    assignee: null,
    room: null,
    icon: 'wrench',
    tone: 'sky',
    recurring_cost: null,
  })
  const { rejected, errorOf, settle, replace } = useRejectedFields<
    TaskFormField,
    keyof typeof problems
  >(problems)
  const shown = task === null ? draft : taskForm(task)
  const chosen = task ?? draftChoices
  const open = task === null ? null : openTodo(task, todos)

  const change = (changes: Partial<TaskForm>): boolean => {
    if (task === null) {
      setDraft((current) => ({ ...current, ...changes }))
      settle(Object.keys(changes), [])
      return true
    }
    const result = taskChange(task, changes)
    settle(Object.keys(changes), 'wrong' in result ? result.wrong : [])
    if ('wrong' in result) return false
    if (Object.keys(result.fields).length > 0) updateTask(task.id, result.fields)
    return true
  }
  const choose = (choice: Partial<TaskChoices>) => {
    if (task === null) setDraftChoices((current) => ({ ...current, ...choice }))
    else updateTask(task.id, choice)
  }
  // With a cost the task has no amount of its own
  const chooseCost = (recurring_cost: string | null) => {
    settle(['cost'], [])
    if (task === null) {
      setDraftChoices((current) => ({ ...current, recurring_cost }))
      setDraft((current) => ({ ...current, cost: '' }))
    } else {
      updateTask(
        task.id,
        recurring_cost === null ? { recurring_cost } : { recurring_cost, cost: null },
      )
    }
  }

  return (
    <Page>
      <PageHeader title={task === null ? 'Neue Aufgabe' : 'Aufgabe bearbeiten'} />
      <form
        className={styles.form}
        onSubmit={
          task === null
            ? (event) => {
                event.preventDefault()
                const read = readTaskForm(draft)
                if ('wrong' in read) {
                  showWrong(event.currentTarget, () => replace(read.wrong))
                  return
                }
                addTask({ ...read.values, ...draftChoices })
                void navigate(doneTo, { replace: true })
              }
            : undefined
        }
      >
        <TextField
          label="Was steht an?"
          type="text"
          autoComplete="off"
          maxLength={recurringTaskLimits.title}
          value={shown.title}
          onCommit={(title) => change({ title })}
          error={errorOf('title')}
        />
        <IconChoice
          label="Welches Symbol?"
          icons={icons}
          value={chosen.icon}
          tone={chosen.tone}
          onChange={(icon) => choose({ icon })}
        />
        <ToneChoice
          label="Welche Farbe?"
          value={chosen.tone}
          icon={chosen.icon}
          onChange={(tone) => choose({ tone })}
        />
        {task === null ? (
          <RecurringPlanFields plan={draft} today={today} wrong={rejected} onChange={change} />
        ) : (
          <div className={styles.plan}>
            <p className={styles.planLabel}>Plan</p>
            <p>
              {[
                intervalLabel(task.interval_months),
                leadLabel(task.lead_days),
                `ab\u00a0${longDay(task.anchor_date)}`,
              ].join(' · ')}
            </p>
            <Button size="small" variant="ghost" onClick={() => plan.current?.open()}>
              Plan ändern …
            </Button>
          </div>
        )}
        <PriorityControl
          label="Wie wichtig?"
          value={chosen.priority}
          onChange={(priority) => choose({ priority })}
        />
        <PersonControl
          label="Wer kümmert sich?"
          people={people}
          me={me}
          value={chosen.assignee}
          onChange={(assignee) => choose({ assignee })}
        />
        <RoomChoice
          label="Wo?"
          rooms={rooms}
          value={chosen.room}
          onChange={(room) => choose({ room })}
        />
        {costsOn && (
          <CostChoice
            kind="maintenance"
            costs={costs}
            value={chosen.recurring_cost}
            today={today}
            onChange={chooseCost}
          />
        )}
        {chosen.recurring_cost === null && (
          <TextField
            label="Kosten pro Mal in Euro"
            type="decimal"
            width="short"
            autoComplete="off"
            hint="Das Feld darf leer bleiben."
            value={shown.cost}
            onCommit={(cost) => change({ cost })}
            error={errorOf('cost')}
          />
        )}
        <TextField
          label="Notiz"
          type="multiline"
          autoComplete="off"
          maxLength={recurringTaskLimits.note}
          value={shown.note}
          onCommit={(note) => change({ note })}
        />
        {task === null && (
          <Button type="submit" variant="primary">
            Anlegen
          </Button>
        )}
      </form>
      {task !== null && (
        <RecurringPlanSheet
          ref={plan}
          task={task}
          today={today}
          onSave={(fields) => updateTask(task.id, fields)}
        />
      )}
      {task !== null && (
        <DetailFooter
          doneTo={doneTo}
          name={task.title}
          detail={open === null ? undefined : 'Das offene Todo wird mit gelöscht.'}
          onDelete={() => deleteTask(task.id, open?.id ?? null)}
        />
      )}
    </Page>
  )
}
