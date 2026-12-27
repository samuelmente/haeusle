import { useRef } from 'react'
import { type Person, PersonAvatar } from '@/components/blocks/PersonAvatar/PersonAvatar'
import { RescheduleDialog } from '@/components/blocks/RescheduleDialog/RescheduleDialog'
import { Checkbox } from '@/components/ui/Checkbox/Checkbox'
import { Emphasis } from '@/components/ui/Emphasis/Emphasis'
import { ListRow } from '@/components/ui/ListRow/ListRow'
import { type RescheduleQuestion, useAskingCheck } from '@/components/shared/useAskingCheck'
import type { OnSettling } from '@/components/shared/useHeldCheck'
import type { DueLabel } from '@/lib/todos/dueLabel'

type RecurringRowProps = {
  title: string
  // Already saved as done, the page only keeps it in its place
  moved: boolean
  due: DueLabel | null
  room: string | null
  person: Person | null
  // The todo's page, once the task has one
  to: string | null
  onCheck: () => void
  onSettling: OnSettling
  reschedule: RescheduleQuestion | null
}

export function RecurringRow({
  title,
  moved,
  due,
  room,
  person,
  to,
  onCheck,
  onSettling,
  reschedule,
}: RecurringRowProps) {
  const row = useRef<HTMLLIElement>(null)
  const { checked, check, dialog } = useAskingCheck(
    row,
    moved,
    () => onCheck(),
    reschedule,
    onSettling,
  )

  return (
    <ListRow
      ref={row}
      as="li"
      start={
        <>
          <Checkbox
            checked={checked}
            onChange={(next) => {
              if (!moved) check(next)
            }}
            label={title}
            edge="flush"
          />
          {dialog && <RescheduleDialog {...dialog} />}
        </>
      }
      title={title}
      to={to}
      done={checked}
      details={[
        due === null ? null : (
          <Emphasis key="due" tone={due.urgent ? 'urgent' : null}>
            {due.label}
          </Emphasis>
        ),
        room === null ? null : <span key="room">{room}</span>,
      ]}
      end={<PersonAvatar person={person} />}
    />
  )
}
