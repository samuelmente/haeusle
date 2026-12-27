import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { useParams } from 'react-router'
import { PersonAvatar } from '@/components/blocks/PersonAvatar/PersonAvatar'
import { afterAnimations } from '@/components/shared/afterAnimations'
import { Button } from '@/components/ui/Button/Button'
import { DetailFooter } from '@/components/ui/DetailFooter/DetailFooter'
import { DoneSticker } from '@/components/ui/DoneSticker/DoneSticker'
import { IconTile } from '@/components/ui/IconTile/IconTile'
import { InlineTextField } from '@/components/ui/InlineTextField/InlineTextField'
import { KeyFigures } from '@/components/ui/KeyFigures/KeyFigures'
import { MissingNotice } from '@/components/ui/MissingNotice/MissingNotice'
import { MoneyAmount } from '@/components/blocks/MoneyAmount/MoneyAmount'
import { Page } from '@/components/ui/Page/Page'
import { PageHeader } from '@/components/ui/PageHeader/PageHeader'
import { Section } from '@/components/ui/Section/Section'
import { SegmentBar } from '@/components/ui/SegmentBar/SegmentBar'
import { StatusMark } from '@/components/ui/StatusMark/StatusMark'
import { TextField } from '@/components/ui/TextField/TextField'
import { usePeople } from '@/data/people'
import {
  projectLimits,
  useDoneProjectEntries,
  useProjects,
  type Project,
  type ProjectChanges,
} from '@/data/projects'
import { useRooms } from '@/data/rooms'
import { useModules } from '@/data/settings'
import { useShopping } from '@/data/shopping'
import { useTodos } from '@/data/todos'
import { useCameFrom } from '@/hooks/useCameFrom'
import { yearOf } from '@/lib/calendarDay'
import { iconSourceChanges } from '@/lib/projects/icon'
import { projectPeriod } from '@/lib/projects/period'
import { isLastCompleted, todoProgress } from '@/lib/projects/progress'
import { statusChanges, statusLabels, statusTone } from '@/lib/projects/status'
import { linkedSummary } from '@/lib/projects/summary'
import { placeName } from '@/lib/rooms'
import { ProjectDetails } from './ProjectDetails'
import { ProjectShopping } from './ProjectShopping'
import { ProjectTodos } from './ProjectTodos'
import styles from './ProjectPage.module.css'

export function ProjectPage() {
  const { id = '' } = useParams()
  // The route stays mounted when switching between projects
  return <ProjectById key={id} id={id} />
}

function ProjectById({ id }: { id: string }) {
  const { projects } = useProjects()
  const project = projects.find((candidate) => candidate.id === id)

  if (!project) {
    return (
      <MissingNotice
        title="Dieses Projekt gibt es nicht"
        text="Es wurde gelöscht, oder der Link stimmt nicht."
        linkLabel="Zu den Projekten"
        to="/projects"
      />
    )
  }

  return <ProjectContent project={project} />
}

function ProjectContent({ project }: { project: Project }) {
  const { updateProject, deleteProject, deleteProjectWithEntries } = useProjects()
  const { todos } = useTodos()
  const { items } = useShopping()
  const shoppingOn = useModules().isOn('shopping')
  const { people, me } = usePeople()
  const rooms = useRooms()
  const cameFrom = useCameFrom()
  // Only checking the last todo here celebrates, not a refetch or the other person
  const [checkedId, setCheckedId] = useState<string | null>(null)
  // Only finishing here lands the sticker, not opening, Angaben or the other person. The button leaves first
  const [finishing, setFinishing] = useState<'leave' | 'land' | null>(null)
  const entriesLoaded = useDoneProjectEntries(project)

  const ownTodos = todos.filter((todo) => todo.project === project.id)
  const ownItems = items.filter((item) => item.project === project.id)
  // Reopened elsewhere, the todo no longer counts as checked here
  if (checkedId !== null && !ownTodos.some((todo) => todo.id === checkedId && todo.completed_at))
    setCheckedId(null)
  const [shownStatus, setShownStatus] = useState(project.status)
  if (project.status !== shownStatus) {
    setShownStatus(project.status)
    // Undone by the server or the other person, a later Erledigt does not land
    if (shownStatus === 'done') setFinishing(null)
  }

  const tone = statusTone(project.status)
  const assignee = people.find((person) => person.id === project.assignee) ?? null
  const update = (changes: ProjectChanges) => updateProject(project.id, changes)
  const progress = todoProgress(project, todos)
  const allDone = progress.done === progress.total
  const celebrating = checkedId !== null && isLastCompleted(ownTodos, checkedId)
  const finishRef = useRef<HTMLDivElement>(null)
  const statusRef = useRef<HTMLSpanElement>(null)
  const finish = () => {
    if (finishing === 'leave') return
    flushSync(() => {
      setFinishing('leave')
      // Set back to active later, the button is just there again
      setCheckedId(null)
    })
    const left = afterAnimations(finishRef.current)
    update(statusChanges(project, 'done', new Date(), me))
    void left.then(() => {
      flushSync(() => setFinishing((current) => (current === 'leave' ? 'land' : current)))
      // The button took the focus with it, but someone may have moved on to a field meanwhile
      if (document.activeElement === document.body)
        statusRef.current?.focus({ preventScroll: true })
    })
  }
  const hasFigures = progress.total > 0 || project.planned_cost !== null
  const linked = {
    todos: ownTodos.map((todo) => todo.id),
    items: ownItems.map((item) => item.id),
  }
  const linkedCount = linked.todos.length + linked.items.length

  return (
    <Page width="wide">
      <div className={styles.layout}>
        <div className={styles.head}>
          {project.status === 'done' && finishing !== 'leave' && (
            <div className={styles.sticker}>
              <DoneSticker
                year={project.actual_end === null ? null : yearOf(project.actual_end)}
                entrance={finishing === 'land' ? 'land' : 'none'}
                onLanded={() => setFinishing(null)}
              />
            </div>
          )}
          <PageHeader
            name={project.title}
            leading={<IconTile icon={project.icon} tone={tone} />}
            leadingPosition="above"
            title={
              <InlineTextField
                label="Titel"
                value={project.title}
                maxLength={projectLimits.title}
                onCommit={(title) => update(iconSourceChanges(project, { title }))}
              />
            }
            note={
              <span ref={statusRef} tabIndex={-1} className={styles.status}>
                <StatusMark tone={tone} size="large">
                  {statusLabels[project.status]}
                </StatusMark>
                · {placeName(rooms, project.room)}
              </span>
            }
            noteSize="small"
            details={
              <>
                <p>{projectPeriod(project)}</p>
                {assignee !== null && (
                  <p className={styles.person}>
                    <PersonAvatar person={assignee} />
                    <span>
                      <b className={styles.name}>{assignee.name}</b> ist verantwortlich
                    </span>
                  </p>
                )}
              </>
            }
          />
        </div>
        {hasFigures && (
          <div className={styles.figures}>
            {progress.total > 0 && (
              <div className={styles.progress}>
                <SegmentBar
                  label={
                    allDone
                      ? 'Alle Todos erledigt'
                      : `${progress.done} von ${progress.total} Todos erledigt`
                  }
                  value={progress.done}
                  max={progress.total}
                  celebration={celebrating ? 'confetti' : 'none'}
                />
                {allDone && (project.status !== 'done' || finishing === 'leave') && (
                  <div
                    ref={finishRef}
                    className={styles.finish}
                    data-enter={celebrating ? 'fade' : 'none'}
                    data-leaving={finishing === 'leave'}
                  >
                    <Button variant="primary" onClick={finish}>
                      Projekt abschließen
                    </Button>
                  </div>
                )}
              </div>
            )}
            {project.planned_cost !== null && (
              <KeyFigures
                figures={[
                  {
                    label: 'Geplant',
                    value: <MoneyAmount cents={project.planned_cost} precision="euro" />,
                  },
                ]}
              />
            )}
          </div>
        )}
        <div className={styles.content}>
          <ProjectTodos
            project={project}
            onCompletedChange={(id, completed) => setCheckedId(completed ? id : null)}
          />
          {shoppingOn && <ProjectShopping project={project} />}
          <Section title="Notizen" spacing="small">
            <TextField
              label="Notizen"
              labelDisplay="hidden"
              type="multiline"
              height="tall"
              autoComplete="off"
              maxLength={projectLimits.notes}
              value={project.notes ?? ''}
              onCommit={(text) => update({ notes: text === '' ? null : text })}
            />
          </Section>
          <hr className={styles.divider} />
          <ProjectDetails project={project} />
          {/* Before that, Alles löschen would miss entries the lists leave out */}
          {entriesLoaded && (
            <DetailFooter
              doneTo={cameFrom ?? '/projects'}
              name={project.title}
              detail={
                linkedCount === 0
                  ? undefined
                  : linkedSummary(linked.todos.length, linked.items.length)
              }
              confirmLabel={linkedCount === 0 ? undefined : 'Alles löschen'}
              alternative={
                linkedCount === 0
                  ? undefined
                  : {
                      label: 'Nur das Projekt',
                      onChoose: () => deleteProject(project.id),
                    }
              }
              onDelete={() => deleteProjectWithEntries(project.id, linked)}
            />
          )}
        </div>
      </div>
    </Page>
  )
}
