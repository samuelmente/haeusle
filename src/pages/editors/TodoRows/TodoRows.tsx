import { type ComponentProps, ViewTransition } from 'react'
import { TodoRow } from '@/components/blocks/TodoRow/TodoRow'
import { dropLiveClaim, useLiveClaims } from '@/data/liveClaims'
import { holdPlaces } from '@/data/elsewhere'
import { usePeople } from '@/data/people'
import { useProjects } from '@/data/projects'
import { useRescheduleQuestion } from '@/data/rescheduleQuestion'
import { useRooms } from '@/data/rooms'
import { useModules } from '@/data/settings'
import { type Todo, useTodos } from '@/data/todos'
import { useToday } from '@/hooks/useToday'
import { todoRowView } from '@/lib/todos/rowView'
import type { TodoRowsVariant } from './TodoRows.variants'

type TodoRowsProps = {
  // The page may pass a deferred list. Only the order counts, and what a deleted todo looked like
  todos: readonly Todo[]
  variant: TodoRowsVariant
  state?: ComponentProps<typeof TodoRow>['state']
  onCompletedChange?: (id: string, completed: boolean) => void
}

const looks = {
  list: { transition: 'todos', size: 'regular', edge: 'inset' },
  overview: { transition: 'overview', size: 'compact', edge: 'inset' },
  project: { transition: 'project-todo', size: 'compact', edge: 'flush' },
} as const satisfies Record<
  TodoRowsVariant,
  { transition: string } & Pick<ComponentProps<typeof TodoRow>, 'size' | 'edge'>
>

export function TodoRows({ todos: placed, variant, state, onCompletedChange }: TodoRowsProps) {
  const { todos, setCompleted, setClaimed, deleteTodo } = useTodos()
  const { people, me } = usePeople()
  const rooms = useRooms()
  const { projects } = useProjects()
  const projectsOn = useModules().isOn('projects')
  const today = useToday()
  const rescheduleQuestion = useRescheduleQuestion(today)
  const liveClaims = useLiveClaims()
  const { transition, size, edge } = looks[variant]
  const current = new Map(todos.map((todo) => [todo.id, todo]))
  // Rows on a project's page name the room, not the project
  const namesProject = projectsOn && variant !== 'project'
  const context = { me, people, rooms, projects: namesProject ? projects : [], today }

  return (
    // Stays when empty: inside a new list the first row would come in without its transition
    <ul role="list">
      {placed.map((placedTodo) => {
        const { id } = placedTodo
        const todo = current.get(id) ?? placedTodo
        return (
          <ViewTransition key={id} name={`${transition}-${id}`}>
            <TodoRow
              {...todoRowView(todo, context)}
              claimEntrance={liveClaims.has(id) ? 'stick' : 'none'}
              onClaimStuck={() => dropLiveClaim(id)}
              onCompletedChange={(completed) => {
                onCompletedChange?.(id, completed)
                setCompleted(id, completed)
              }}
              onClaimedChange={(claimed) => setClaimed(id, claimed)}
              deleted={!current.has(id)}
              onDelete={() => deleteTodo(id)}
              onSettling={holdPlaces}
              reschedule={rescheduleQuestion(todo)}
              to={`/todos/${id}`}
              state={state}
              size={size}
              edge={edge}
            />
          </ViewTransition>
        )
      })}
    </ul>
  )
}
