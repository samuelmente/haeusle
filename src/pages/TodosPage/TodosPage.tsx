import { PersonAvatar } from '@/components/blocks/PersonAvatar/PersonAvatar'
import { TodoNote } from '@/components/blocks/TodoNote/TodoNote'
import { ChipGroup } from '@/components/ui/ChipGroup/ChipGroup'
import { ListGroup } from '@/components/ui/ListGroup/ListGroup'
import { RollingNumber } from '@/components/ui/RollingNumber/RollingNumber'
import { SegmentedControl } from '@/components/ui/SegmentedControl/SegmentedControl'
import { Page } from '@/components/ui/Page/Page'
import { PageHeader } from '@/components/ui/PageHeader/PageHeader'
import { usePeople } from '@/data/people'
import { useModules } from '@/data/settings'
import { todoLimits, useTodos } from '@/data/todos'
import { useDeferredHere } from '@/data/elsewhere'
import { useTodoFilter } from '@/hooks/useTodoFilter'
import { useToday } from '@/hooks/useToday'
import {
  filterTodos,
  filterTodosByProject,
  type TodoFilter,
  type TodoProjectFilter,
} from '@/lib/todos/filter'
import { countOpen, groupTodos, type TodoGroups } from '@/lib/todos/order'
import { useNavigate } from 'react-router'
import { TodoRows } from '@/pages/editors/TodoRows/TodoRows'
import styles from './TodosPage.module.css'

const openKinds = ['now', 'next', 'later'] as const satisfies readonly (keyof TodoGroups<unknown>)[]

const groupTitles = {
  now: 'Jetzt',
  next: 'Als Nächstes',
  later: 'Irgendwann',
  done: 'Erledigt',
} satisfies Record<keyof TodoGroups<unknown>, string>

export function TodosPage() {
  const { todos, addTodo, loadOlder } = useTodos()
  const { people, me } = usePeople()
  const today = useToday()
  const others = people.filter((person) => person.id !== me)
  const { filter, changeFilter, projectFilter, changeProjectFilter } = useTodoFilter(
    others.map((person) => person.id),
  )
  const filters = [
    { value: 'all', label: 'Alle' },
    { value: 'mine', label: 'Meine' },
    ...others.map((person) => ({
      value: person.id,
      label: person.name,
      leading: <PersonAvatar person={person} size="small" />,
    })),
  ]
  const projectFilters = [
    { value: 'all', label: 'Alle' },
    { value: 'none', label: 'Ohne Projekt' },
  ] satisfies { value: TodoProjectFilter; label: string }[]
  const projectsOn = useModules().isOn('projects')
  // A filter stored while projects were on stays without effect until they are on again
  const shown = (list: typeof todos) =>
    filterTodosByProject(filterTodos(list, filter, me), projectsOn ? projectFilter : 'all')

  // The cache updates outside a transition. Deferred, an own change glides instead of jumping
  const placed = useDeferredHere(todos)
  const groups = groupTodos(shown(placed), today)
  const openCount = countOpen(shown(todos))
  const navigate = useNavigate()
  const shownKinds = openKinds.filter((kind) => groups[kind].length > 0)
  const quickAdd = {
    variant: 'full',
    maxLength: todoLimits.title,
    onAdd: (title: string) => void navigate(`/todos/${addTodo(title)}`),
  } as const

  return (
    <Page>
      <PageHeader
        title="Todos"
        note={
          <>
            <RollingNumber value={openCount} /> offen
          </>
        }
      />
      <div className={styles.filters}>
        {people.length > 1 && (
          <ChipGroup<TodoFilter>
            label="Wessen Todos?"
            legend="hidden"
            layout="scroll"
            options={filters}
            value={filter}
            onChange={changeFilter}
          />
        )}
        {projectsOn && (
          <SegmentedControl
            label="Welche Todos?"
            legend="hidden"
            options={projectFilters}
            value={projectFilter}
            onChange={changeProjectFilter}
          />
        )}
      </div>
      {shownKinds.length === 0 && <TodoNote {...quickAdd} />}
      {shownKinds.map((kind, index) => (
        <ListGroup
          // Fixed for the first group, so the quick add keeps its text when that group changes
          key={index === 0 ? 'first' : kind}
          title={groupTitles[kind]}
          count={groups[kind].length}
          tone={kind === 'now' ? 'brick' : undefined}
        >
          {index === 0 ? (
            <TodoNote {...quickAdd}>
              <TodoRows todos={groups[kind]} variant="list" />
            </TodoNote>
          ) : (
            <TodoNote variant="plain">
              <TodoRows todos={groups[kind]} variant="list" />
            </TodoNote>
          )}
        </ListGroup>
      ))}
      <ListGroup
        title={groupTitles.done}
        count={groups.done.length}
        fold="folded"
        older={{ label: 'Ältere laden', onLoad: loadOlder }}
      >
        {(more) => (
          <TodoNote variant="plain">
            <TodoRows todos={groups.done} variant="list" />
            {more !== null && <div className={styles.older}>{more}</div>}
          </TodoNote>
        )}
      </ListGroup>
    </Page>
  )
}
