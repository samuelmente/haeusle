import { QuickAdd } from '@/components/ui/QuickAdd/QuickAdd'
import { Section } from '@/components/ui/Section/Section'
import { usePeople } from '@/data/people'
import { relationChanges, useProjects, type Project } from '@/data/projects'
import { useRooms } from '@/data/rooms'
import { todoLimits, useTodos, type Todo } from '@/data/todos'
import { useDeferredHere } from '@/data/elsewhere'
import { useToday } from '@/hooks/useToday'
import { assignableTodos } from '@/lib/projects/assignable'
import { countOpen, groupTodos } from '@/lib/todos/order'
import { TodoRows } from '@/pages/editors/TodoRows/TodoRows'
import { AssignExisting } from './AssignExisting'
import styles from './ProjectPage.module.css'

type ProjectTodosProps = {
  project: Project
  onCompletedChange: (id: string, completed: boolean) => void
}

export function ProjectTodos({ project, onCompletedChange }: ProjectTodosProps) {
  const { assignTodos } = useProjects()
  const { todos, addTodo } = useTodos()
  const { people, me } = usePeople()
  const rooms = useRooms()
  const today = useToday()

  const inProject = (todo: Todo) => todo.project === project.id
  const own = todos.filter(inProject)
  // The cache updates outside a transition. Deferred, an own change glides instead of jumping
  const placed = groupTodos(useDeferredHere(todos).filter(inProject), today)
  // Entries here name the room, not the project
  const context = { me, people, rooms, projects: [], today }

  return (
    <Section
      title="Todos"
      spacing="small"
      action={
        own.length > 0 ? <span className={styles.count}>{countOpen(own)} offen</span> : undefined
      }
    >
      <div>
        <div className={styles.rows}>
          <TodoRows
            todos={[...placed.now, ...placed.next, ...placed.later, ...placed.done]}
            variant="project"
            state={{ from: `/projects/${project.id}` }}
            onCompletedChange={onCompletedChange}
          />
        </div>
        <QuickAdd
          variant="inline"
          label="Neues Todo im Projekt"
          placeholder="Todo hinzufügen"
          submitLabel="Todo hinzufügen"
          maxLength={todoLimits.title}
          onAdd={(title) => {
            addTodo(title, relationChanges(project))
          }}
        />
        <AssignExisting
          title="Todos zuordnen"
          entries={assignableTodos(todos, context)}
          onAssign={(ids) => assignTodos(project, ids)}
        />
      </div>
    </Section>
  )
}
