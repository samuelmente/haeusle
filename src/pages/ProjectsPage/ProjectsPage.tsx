import { use } from 'react'
import { OpenNewSheet } from '@/components/shared/openNewSheet'
import { ProjectRow } from '@/components/blocks/ProjectRow/ProjectRow'
import { Companion } from '@/components/blocks/Companion/Companion'
import { Button } from '@/components/ui/Button/Button'
import { Icon } from '@/components/ui/Icon/Icon'
import { ListGroup } from '@/components/ui/ListGroup/ListGroup'
import { Page } from '@/components/ui/Page/Page'
import { PageHeader } from '@/components/ui/PageHeader/PageHeader'
import { useCompanion } from '@/data/people'
import { type Project, useProjects } from '@/data/projects'
import { useRooms } from '@/data/rooms'
import { useTodos } from '@/data/todos'
import { useToday } from '@/hooks/useToday'
import { groupProjects } from '@/lib/projects/order'
import { todoProgress } from '@/lib/projects/progress'
import { projectRowView } from '@/lib/projects/rowView'
import { projectsSummary } from '@/lib/projects/summary'
import styles from './ProjectsPage.module.css'

export function ProjectsPage() {
  const { projects } = useProjects()
  const { todos } = useTodos()
  const rooms = useRooms()
  const today = useToday()
  const companion = useCompanion()
  const groups = groupProjects(projects)
  const openNewSheet = use(OpenNewSheet)

  const rows = (list: readonly Project[]) =>
    list.map((project) => {
      const progress = todoProgress(project, todos)
      return (
        <ProjectRow
          key={project.id}
          {...projectRowView(project, { rooms, today })}
          progress={project.status === 'active' && progress.total > 0 ? progress : null}
          to={`/projects/${project.id}`}
        />
      )
    })

  if (projects.length === 0) {
    return (
      <Page>
        <PageHeader title="Projekte" note="Was am Haus ansteht" />
        <div className={styles.empty}>
          <div className={styles.companion}>
            <Companion companion={companion} pose="sit" />
          </div>
          <h2 className={styles.emptyTitle}>Noch keine Projekte</h2>
          <p className={styles.emptyText}>
            Vom ersten Gedanken bis zum nachgetragenen Umbau von früher
          </p>
          <Button variant="primary" onClick={() => openNewSheet('project')}>
            <Icon name="plus" />
            Neues Projekt
          </Button>
        </div>
      </Page>
    )
  }

  return (
    <Page>
      <PageHeader
        title="Projekte"
        note={projectsSummary(projects)}
        action={
          <Button
            variant="primary"
            size="icon"
            aria-label="Neues Projekt"
            onClick={() => openNewSheet('project')}
          >
            <Icon name="plus" />
          </Button>
        }
      />
      {groups.active.length > 0 && (
        <ListGroup title="Läuft" count={groups.active.length}>
          <ul role="list">{rows(groups.active)}</ul>
        </ListGroup>
      )}
      {groups.planned.length > 0 && (
        <ListGroup title="Geplant" count={groups.planned.length}>
          <ul role="list">{rows(groups.planned)}</ul>
        </ListGroup>
      )}
      {groups.ideas.length > 0 && (
        <ListGroup title="Ideen" count={groups.ideas.length}>
          <ul role="list">{rows(groups.ideas)}</ul>
        </ListGroup>
      )}
      {groups.done.length > 0 && (
        <ListGroup title="Erledigt" count={groups.done.length} fold="folded">
          <ul role="list">{rows(groups.done)}</ul>
        </ListGroup>
      )}
    </Page>
  )
}
