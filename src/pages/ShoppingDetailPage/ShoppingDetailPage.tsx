import { useParams } from 'react-router'
import { PersonControl } from '@/components/blocks/PersonControl/PersonControl'
import { RelationField } from '@/components/blocks/RelationField/RelationField'
import { RoomChoice } from '@/components/blocks/RoomChoice/RoomChoice'
import { useRejectedFields } from '@/components/shared/useRejectedFields'
import { ChipGroup } from '@/components/ui/ChipGroup/ChipGroup'
import { DateChoice } from '@/components/ui/DateChoice/DateChoice'
import { iconLabels } from '@/components/ui/Icon/Icon.variants'
import { IconChoice } from '@/components/ui/IconChoice/IconChoice'
import { DetailFooter } from '@/components/ui/DetailFooter/DetailFooter'
import { InlineTextField } from '@/components/ui/InlineTextField/InlineTextField'
import { MissingNotice } from '@/components/ui/MissingNotice/MissingNotice'
import { MoneyAmount } from '@/components/blocks/MoneyAmount/MoneyAmount'
import { SegmentedControl } from '@/components/ui/SegmentedControl/SegmentedControl'
import { TextField } from '@/components/ui/TextField/TextField'
import { ToneChoice } from '@/components/ui/ToneChoice/ToneChoice'
import { Page } from '@/components/ui/Page/Page'
import { PageHeader } from '@/components/ui/PageHeader/PageHeader'
import { usePeople } from '@/data/people'
import { relationChanges, useProjects } from '@/data/projects'
import { useRooms } from '@/data/rooms'
import { useModules } from '@/data/settings'
import { shoppingIcons, useShopping, useShoppingItem, type ShoppingChanges } from '@/data/shopping'
import { useCameFrom } from '@/hooks/useCameFrom'
import { useToday } from '@/hooks/useToday'
import { addCalendarDays, calendarDayOrNull } from '@/lib/calendarDay'
import { euroInput, parseEuro } from '@/lib/money'
import { placeName } from '@/lib/rooms'
import { shoppingLimits } from '@/lib/shopping/limits'
import { shopsOf } from '@/lib/shopping/shops'
import { normalizeLink } from '@/lib/shopping/link'
import type { ShoppingStatus } from '@/lib/shopping/order'
import { totalPrice } from '@/lib/shopping/total'
import { parseTracking, type Carrier } from '@/lib/shopping/tracking'
import { wishLook } from '@/lib/shopping/wishIcon'
import { wholeNumber } from '@/lib/wholeNumber'
import styles from './ShoppingDetailPage.module.css'

const icons = shoppingIcons.map((name) => ({ name, label: iconLabels[name] }))

const statusOptions = [
  { value: 'wish', label: 'Wunsch' },
  { value: 'to_buy', label: 'Kaufen' },
  { value: 'ordered', label: 'Bestellt' },
  { value: 'arrived', label: 'Da' },
] as const satisfies readonly { value: ShoppingStatus; label: string }[]

const carrierOptions = [
  { value: 'dhl', label: 'DHL' },
  { value: 'hermes', label: 'Hermes' },
  { value: 'dpd', label: 'DPD' },
  { value: 'gls', label: 'GLS' },
  { value: 'ups', label: 'UPS' },
  { value: 'other', label: 'Anderer' },
] as const satisfies readonly { value: Carrier; label: string }[]

type CheckedField = 'link' | 'quantity' | 'price'

const problems = {
  link: 'Das ist kein Link. Etwa so: bauhaus.de/silikon',
  quantity: 'Eine ganze Zahl von 1 bis 999 eintragen.',
  price: 'Den Preis wie 17,80 eintragen.',
} satisfies Record<CheckedField, string>

export function ShoppingDetailPage() {
  const { id = '' } = useParams()
  // The route stays mounted when switching between items
  return <ShoppingDetail key={id} id={id} />
}

function ShoppingDetail({ id }: { id: string }) {
  const { items, setStatus, updateItem, deleteItem } = useShopping()
  const { people, me } = usePeople()
  const rooms = useRooms()
  const { projects } = useProjects()
  const projectsOn = useModules().isOn('projects')
  const today = useToday()
  const { errorOf, settle } = useRejectedFields(problems)
  const cameFrom = useCameFrom()
  const item = useShoppingItem(id)

  if (item === null) return <MissingItem />
  if (item === undefined) return null

  const projectRoom = projects.find((project) => project.id === item.project)?.room ?? null
  const look = wishLook(item, rooms.find((room) => room.id === item.room)?.icon ?? null)

  const save = (field: CheckedField, changes: ShoppingChanges | null) => {
    settle([field], changes === null ? [field] : [])
    if (changes === null) return false
    updateItem(item.id, changes)
    return true
  }
  const quickDates = [
    { label: 'Morgen', date: addCalendarDays(today, 1) },
    { label: 'Übermorgen', date: addCalendarDays(today, 2) },
    { label: 'Nächste Woche', date: addCalendarDays(today, 7) },
  ]

  return (
    <Page>
      <PageHeader
        name={item.title}
        size="medium"
        title={
          <InlineTextField
            label="Titel"
            value={item.title}
            maxLength={shoppingLimits.title}
            onCommit={(title) => updateItem(item.id, { title })}
          />
        }
      />
      <SegmentedControl
        label="Stand"
        options={statusOptions}
        value={item.status}
        onChange={(status) => setStatus(item.id, status)}
      />
      {item.status === 'ordered' && (
        <div className={styles.appearing}>
          <DateChoice
            label="Wann kommt es?"
            options={quickDates}
            none={{ label: 'Ohne Datum' }}
            date={item.delivery_date}
            suggestion={addCalendarDays(today, 1)}
            fieldLabel="Lieferdatum"
            onChange={(date) => updateItem(item.id, { delivery_date: calendarDayOrNull(date) })}
          />
          <TextField
            label="Sendung, Link oder Nummer"
            type="code"
            autoComplete="off"
            value={item.tracking_url ?? item.tracking_number ?? ''}
            onCommit={(text) => updateItem(item.id, parseTracking(text, item.carrier))}
          />
          {item.tracking_number !== null && (
            <ChipGroup
              label="Welcher Versender?"
              options={carrierOptions}
              value={item.carrier}
              onChange={(carrier) => updateItem(item.id, { carrier })}
            />
          )}
        </div>
      )}
      <PersonControl
        label="Wer kümmert sich?"
        people={people}
        me={me}
        value={item.assignee}
        onChange={(assignee) => updateItem(item.id, { assignee })}
      />
      {projectsOn && (
        <RelationField
          kind="project"
          label="Gehört zu"
          place={placeName(rooms, item.room)}
          projects={projects}
          value={item.project}
          onChange={(project) => updateItem(item.id, relationChanges(project))}
        />
      )}
      {projectRoom === null && (
        <RoomChoice
          label="Wo?"
          rooms={rooms}
          value={item.room}
          onChange={(room) => updateItem(item.id, { room })}
        />
      )}
      {item.status === 'wish' && (
        <div className={styles.appearing}>
          <IconChoice
            label="Welches Symbol?"
            icons={icons}
            value={look.icon}
            tone={look.tone}
            onChange={(icon) => updateItem(item.id, { icon })}
          />
          <ToneChoice
            label="Welche Farbe?"
            value={look.tone}
            icon={look.icon}
            onChange={(tone) => updateItem(item.id, { tone })}
          />
        </div>
      )}
      <div className={styles.fields}>
        <TextField
          label="Shop"
          type="text"
          autoComplete="off"
          maxLength={shoppingLimits.shop}
          suggestions={shopsOf(items).map(({ name }) => name)}
          value={item.shop ?? ''}
          onCommit={(text) => updateItem(item.id, { shop: text === '' ? null : text })}
        />
        <TextField
          label="Link"
          type="url"
          autoComplete="off"
          error={errorOf('link')}
          value={item.link ?? ''}
          onCommit={(text) => {
            if (text === '') return save('link', { link: null })
            const link = normalizeLink(text)
            return save('link', link === null ? null : { link })
          }}
        />
        <div className={styles.pair}>
          <div className={styles.cell}>
            <TextField
              label="Menge"
              type="integer"
              autoComplete="off"
              maxLength={3}
              error={errorOf('quantity')}
              value={String(item.quantity)}
              onCommit={(text) => {
                const quantity = wholeNumber(text, 1, 999)
                return save('quantity', quantity === null ? null : { quantity })
              }}
            />
          </div>
          <div className={styles.cell}>
            <TextField
              label="Preis pro Stück in €"
              type="decimal"
              autoComplete="off"
              error={errorOf('price')}
              value={item.price === null ? '' : euroInput(item.price)}
              onCommit={(text) => {
                const cents = text === '' ? 0 : parseEuro(text)
                return save('price', cents === null ? null : { price: cents === 0 ? null : cents })
              }}
            />
          </div>
        </div>
        {item.price !== null && item.quantity > 1 && (
          <p className={styles.text}>
            Zusammen <MoneyAmount cents={totalPrice([item])} />
          </p>
        )}
        <TextField
          label="Notiz"
          type="multiline"
          autoComplete="off"
          maxLength={shoppingLimits.note}
          value={item.note ?? ''}
          onCommit={(text) => updateItem(item.id, { note: text === '' ? null : text })}
        />
      </div>
      <DetailFooter
        doneTo={cameFrom ?? '/shopping'}
        name={item.title}
        onDelete={() => deleteItem(item.id)}
      />
    </Page>
  )
}

function MissingItem() {
  return (
    <MissingNotice
      title="Diesen Einkauf gibt es nicht"
      text="Er wurde gelöscht, oder der Link stimmt nicht."
      linkLabel="Zum Einkauf"
      to="/shopping"
    />
  )
}
