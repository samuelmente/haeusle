import { ViewTransition } from 'react'
import { useNavigate } from 'react-router'
import { ShoppingRow } from '@/components/blocks/ShoppingRow/ShoppingRow'
import { QuickAdd } from '@/components/ui/QuickAdd/QuickAdd'
import { Section } from '@/components/ui/Section/Section'
import { usePeople } from '@/data/people'
import { relationChanges, useProjects, type Project } from '@/data/projects'
import { useRooms } from '@/data/rooms'
import { useShopping, type ShoppingItem } from '@/data/shopping'
import { holdPlaces, useDeferredHere } from '@/data/elsewhere'
import { useToday } from '@/hooks/useToday'
import { assignableItems } from '@/lib/projects/assignable'
import { countToBuy, groupShoppingItems } from '@/lib/shopping/order'
import { parseQuickEntry } from '@/lib/shopping/quickEntry'
import { shoppingRowView } from '@/lib/shopping/rowView'
import { AssignExisting } from './AssignExisting'
import styles from './ProjectPage.module.css'

export function ProjectShopping({ project }: { project: Project }) {
  const { assignItems } = useProjects()
  const { items, addItem, actOnItem } = useShopping()
  const { people } = usePeople()
  const rooms = useRooms()
  const today = useToday()
  const navigate = useNavigate()
  const backHere = { from: `/projects/${project.id}` }

  const inProject = (item: ShoppingItem) => item.project === project.id
  const own = items.filter(inProject)
  // The cache updates outside a transition. Deferred, an own change glides instead of jumping
  const placed = groupShoppingItems(useDeferredHere(items).filter(inProject))
  const context = { people, rooms, today }

  return (
    <Section
      title="Einkäufe"
      spacing="small"
      action={
        own.length > 0 ? (
          <span className={styles.count}>{countToBuy(own)} zu kaufen</span>
        ) : undefined
      }
    >
      <div>
        <ul role="list" className={styles.rows}>
          {[...placed.toBuy, ...placed.onTheWay, ...placed.wishes, ...placed.arrived].map(
            (item) => (
              <ViewTransition key={item.id} name={`project-item-${item.id}`}>
                <ShoppingRow
                  {...shoppingRowView(item, context)}
                  to={`/shopping/${item.id}`}
                  state={backHere}
                  moved={items.find(({ id }) => id === item.id)?.status !== item.status}
                  onAction={() => actOnItem(item.id, 'all')}
                  onSettling={holdPlaces}
                />
              </ViewTransition>
            ),
          )}
        </ul>
        <QuickAdd
          variant="inline"
          label="Neuer Einkauf im Projekt"
          placeholder="Einkauf hinzufügen"
          submitLabel="Einkauf hinzufügen"
          onAdd={(text) => {
            void navigate(`/shopping/${addItem(parseQuickEntry(text), relationChanges(project))}`, {
              state: backHere,
            })
          }}
        />
        <AssignExisting
          title="Einkäufe zuordnen"
          entries={assignableItems(items, context)}
          onAssign={(ids) => assignItems(project, ids)}
        />
      </div>
    </Section>
  )
}
