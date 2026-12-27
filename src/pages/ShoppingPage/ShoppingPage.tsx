import { useState, ViewTransition } from 'react'
import { ChipGroup } from '@/components/ui/ChipGroup/ChipGroup'
import { ShoppingRow } from '@/components/blocks/ShoppingRow/ShoppingRow'
import { ListGroup } from '@/components/ui/ListGroup/ListGroup'
import { MoneyAmount } from '@/components/blocks/MoneyAmount/MoneyAmount'
import { QuickAdd } from '@/components/ui/QuickAdd/QuickAdd'
import { RollingNumber } from '@/components/ui/RollingNumber/RollingNumber'
import { SegmentedControl } from '@/components/ui/SegmentedControl/SegmentedControl'
import { Page } from '@/components/ui/Page/Page'
import { PageHeader } from '@/components/ui/PageHeader/PageHeader'
import { usePeople } from '@/data/people'
import { useRooms } from '@/data/rooms'
import { useShopping, type ShoppingItem } from '@/data/shopping'
import { holdPlaces, useDeferredHere } from '@/data/elsewhere'
import { useToday } from '@/hooks/useToday'
import type { CalendarDay } from '@/lib/calendarDay'
import { filterShoppingItems, type ShoppingFilter } from '@/lib/shopping/filter'
import { filterByShop, shopsOf } from '@/lib/shopping/shops'
import { groupShoppingItems } from '@/lib/shopping/order'
import { parseQuickEntry } from '@/lib/shopping/quickEntry'
import { shoppingRowView } from '@/lib/shopping/rowView'
import { totalPrice } from '@/lib/shopping/total'
import { useNavigate } from 'react-router'
import rowStyles from '@/styles/rows.module.css'
import styles from './ShoppingPage.module.css'

const filters = [
  { value: 'all', label: 'Alle' },
  { value: 'store', label: 'Im Laden' },
  { value: 'online', label: 'Online' },
] as const satisfies readonly { value: ShoppingFilter; label: string }[]

export function ShoppingPage() {
  const { items: currentItems, addItem, actOnItem, loadOlder } = useShopping()
  // The cache updates outside a transition. Deferred, an own change glides instead of jumping
  const items = useDeferredHere(currentItems)
  const { people } = usePeople()
  const rooms = useRooms()
  const today = useToday()
  // Valid for one day only: a tick on the next day must not file an order under arrived
  const [choice, setChoice] = useState<{
    filter: ShoppingFilter
    shop: string | null
    day: CalendarDay
  }>({ filter: 'all', shop: null, day: today })
  const current = choice.day === today
  const filter = current ? choice.filter : 'all'
  const inSegment = filterShoppingItems(items, filter)
  const shops = shopsOf(inSegment)
  const shopRow = shops.length >= 2
  // A shop whose last item arrived has no chip left to undo the choice
  const shop =
    shopRow && shops.some(({ key }) => key === choice.shop) && current ? choice.shop : null
  const navigate = useNavigate()

  const all = groupShoppingItems(items)
  const groups = groupShoppingItems(filterByShop(inSegment, shop))
  const context = { people, rooms, today }

  const rows = (list: readonly ShoppingItem[]) =>
    list.map((item) => {
      const view = shoppingRowView(item, context)
      const to = `/shopping/${item.id}`
      return (
        <ViewTransition key={item.id} name={`shopping-${item.id}`}>
          <ShoppingRow
            {...view}
            to={to}
            moved={currentItems.find(({ id }) => id === item.id)?.status !== item.status}
            onAction={() => actOnItem(item.id, filter)}
            onSettling={holdPlaces}
          />
        </ViewTransition>
      )
    })

  const nothingShown =
    groups.toBuy.length + groups.onTheWay.length + groups.wishes.length + groups.arrived.length ===
    0

  return (
    <Page>
      <PageHeader
        title="Einkauf"
        note={
          <>
            <RollingNumber value={all.toBuy.length} /> zu kaufen ·{' '}
            <RollingNumber value={all.onTheWay.length} />{' '}
            {all.onTheWay.length === 1 ? 'Paket' : 'Pakete'} unterwegs
          </>
        }
      />

      <QuickAdd
        variant="field"
        label="Neuer Einkauf"
        placeholder="Was fehlt? Name, Link, @Shop"
        submitLabel="Einkauf hinzufügen"
        onAdd={(text) => {
          void navigate(`/shopping/${addItem(parseQuickEntry(text))}`)
        }}
      />

      <div className={styles.filters}>
        <SegmentedControl
          label="Welche Einkäufe?"
          legend="hidden"
          options={filters}
          value={filter}
          onChange={(next) => setChoice({ filter: next, shop, day: today })}
        />
        {shopRow && (
          <ChipGroup
            label="Welcher Shop?"
            legend="hidden"
            layout="scroll"
            options={shops.map(({ key, name, count }) => ({ value: key, label: name, count }))}
            none={{
              label: 'Alle Shops',
              onSelect: () => setChoice({ filter, shop: null, day: today }),
            }}
            value={shop}
            onChange={(next) => setChoice({ filter, shop: next, day: today })}
          />
        )}
      </div>

      {nothingShown && (
        <p className={rowStyles.empty}>
          {filter === 'all' && shop === null ? 'Nichts auf der Liste.' : 'Hier ist gerade nichts.'}
        </p>
      )}

      {groups.toBuy.length > 0 && (
        <ListGroup
          title="Zu kaufen"
          count={groups.toBuy.length}
          aside={<MoneyAmount cents={totalPrice(groups.toBuy)} />}
        >
          <ul role="list">{rows(groups.toBuy)}</ul>
        </ListGroup>
      )}
      {groups.onTheWay.length > 0 && (
        <ListGroup
          title="Unterwegs"
          count={groups.onTheWay.length}
          aside={<MoneyAmount cents={totalPrice(groups.onTheWay)} />}
        >
          <ul role="list">{rows(groups.onTheWay)}</ul>
        </ListGroup>
      )}
      {groups.wishes.length > 0 && (
        <ListGroup
          title="Wünsche"
          count={groups.wishes.length}
          aside={
            <>
              ca. <MoneyAmount cents={totalPrice(groups.wishes)} precision="euro" />
            </>
          }
        >
          <ul role="list">{rows(groups.wishes)}</ul>
        </ListGroup>
      )}
      <ListGroup
        title="Da"
        count={groups.arrived.length}
        fold="folded"
        older={{ label: 'Ältere laden', onLoad: loadOlder }}
      >
        <ul role="list">{rows(groups.arrived)}</ul>
      </ListGroup>
    </Page>
  )
}
