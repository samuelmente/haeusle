import { useImperativeHandle, useRef, useState, type Ref } from 'react'
import { formText } from '@/components/shared/formText'
import { showWrong } from '@/components/shared/showWrong'
import { useRejectedFields } from '@/components/shared/useRejectedFields'
import { DateChoice } from '@/components/ui/DateChoice/DateChoice'
import { Sheet, type SheetHandle, type SheetOpenHandle } from '@/components/ui/Sheet/Sheet'
import { SheetActions } from '@/components/ui/SheetActions/SheetActions'
import { TextField } from '@/components/ui/TextField/TextField'
import { calendarDayOrNull, shortDay, type CalendarDay } from '@/lib/calendarDay'
import type { CostValues } from '@/lib/costs/form'
import {
  newAmountStart,
  readNewAmount,
  type NewAmount,
  type NewAmountField,
} from '@/lib/costs/newAmount'
import styles from '@/styles/dialogs.module.css'

type NewAmountSheetProps = {
  ref: Ref<SheetOpenHandle>
  cost: CostValues
  today: CalendarDay
  onSave: (change: NewAmount) => void
}

const problems = {
  amount: 'Den Betrag wie 98,50 eintragen.',
  from: 'Ein Datum nach dem Beginn und bis zum Ende wählen.',
} satisfies Record<NewAmountField, string>

export function NewAmountSheet({ ref, cost, today, onSave }: NewAmountSheetProps) {
  const sheet = useRef<SheetHandle>(null)
  const suggestion = newAmountStart(cost, today)
  const [round, setRound] = useState(0)
  const [from, setFrom] = useState<CalendarDay | null>(suggestion)
  const { errorOf, settle, replace } = useRejectedFields<NewAmountField>(problems)

  useImperativeHandle(ref, () => ({ open: () => sheet.current?.open() }))

  return (
    <Sheet
      ref={sheet}
      title="Neuer Betrag"
      onOpen={() => {
        setRound((current) => current + 1)
        setFrom(suggestion)
        replace([])
      }}
    >
      <form
        key={round}
        className={styles.form}
        onSubmit={(event) => {
          event.preventDefault()
          const read = readNewAmount(cost, {
            amount: formText(new FormData(event.currentTarget), 'amount'),
            from,
          })
          if ('wrong' in read) {
            showWrong(event.currentTarget, () => replace(read.wrong))
            return
          }
          sheet.current?.close()
          onSave(read)
        }}
      >
        <TextField
          label="Betrag in Euro"
          name="amount"
          type="decimal"
          width="short"
          autoComplete="off"
          error={errorOf('amount')}
        />
        <DateChoice
          label="Ab"
          options={
            suggestion === null ? [] : [{ label: shortDay(suggestion, today), date: suggestion }]
          }
          date={from}
          suggestion={suggestion ?? today}
          fieldLabel="Ab dem"
          error={errorOf('from')}
          onChange={(date) => {
            setFrom(calendarDayOrNull(date))
            settle(['from'], [])
          }}
        />
        <SheetActions submitLabel="Übernehmen" onCancel={() => sheet.current?.close()} />
      </form>
    </Sheet>
  )
}
