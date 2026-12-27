import { useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { NewAmountSheet } from '@/components/blocks/NewAmountSheet/NewAmountSheet'
import { showWrong } from '@/components/shared/showWrong'
import { useRejectedFields } from '@/components/shared/useRejectedFields'
import { Button } from '@/components/ui/Button/Button'
import { ChipGroup } from '@/components/ui/ChipGroup/ChipGroup'
import { DateChoice } from '@/components/ui/DateChoice/DateChoice'
import { DetailFooter } from '@/components/ui/DetailFooter/DetailFooter'
import { Icon } from '@/components/ui/Icon/Icon'
import { iconLabels as sharedIconLabels } from '@/components/ui/Icon/Icon.variants'
import { IconChoice } from '@/components/ui/IconChoice/IconChoice'
import { LinkCard } from '@/components/ui/LinkCard/LinkCard'
import { MissingNotice } from '@/components/ui/MissingNotice/MissingNotice'
import { Page } from '@/components/ui/Page/Page'
import { PageHeader } from '@/components/ui/PageHeader/PageHeader'
import { SegmentedControl } from '@/components/ui/SegmentedControl/SegmentedControl'
import type { SheetOpenHandle } from '@/components/ui/Sheet/Sheet'
import { TextField } from '@/components/ui/TextField/TextField'
import { ToneChoice } from '@/components/ui/ToneChoice/ToneChoice'
import {
  recurringCostLimits,
  useRecurringCost,
  useRecurringCostActions,
  type RecurringCost,
} from '@/data/recurringCosts'
import { useToday } from '@/hooks/useToday'
import { calendarDayOrNull } from '@/lib/calendarDay'
import type { NoticeUnit } from '@/lib/costs/contract'
import { applyCostChange, costChange, costForm, type CostChange } from '@/lib/costs/edit'
import { costTone, readCostForm, type CostForm, type CostFormField } from '@/lib/costs/form'
import { costIcon, costIcons, type CostIconName } from '@/lib/costs/icon'
import { canChangeAmount } from '@/lib/costs/newAmount'
import { costCategories, type CostInterval } from '@/lib/costs/month'
import { categoryLabels } from '@/lib/costs/overview'
import { intervalLabel } from '@/lib/recurring/labels'
import styles from './CostPage.module.css'

const problems = {
  title: 'Einen Titel eintragen.',
  category: 'Eine Art wählen.',
  amount: 'Den Betrag wie 98,50 eintragen.',
  due_month: 'Einen Monat wählen.',
  start_date: 'Ein Datum wählen.',
  end_date: 'Ein Datum ab dem Beginn wählen.',
  notice_period: 'Eine ganze Zahl von 1 bis 365 eintragen.',
  renewal_months: 'Eine ganze Zahl von 1 bis 120 eintragen.',
} satisfies Record<CostFormField, string>

const intervals = [
  { value: 'monthly', label: 'Monat' },
  { value: 'quarterly', label: 'Quartal' },
  { value: 'half_yearly', label: 'Halbjahr' },
  { value: 'yearly', label: 'Jahr' },
] as const satisfies readonly { value: CostInterval; label: string }[]

const months = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez']

const noticeUnits = [
  { value: 'days', label: 'Tage' },
  { value: 'weeks', label: 'Wochen' },
  { value: 'months', label: 'Monate' },
] as const satisfies readonly { value: NoticeUnit; label: string }[]

const iconLabels = { ...sharedIconLabels, couch: 'Hausrat', 'charging-station': 'Ladesäule' }

const doneTo = '/costs'

const dates: readonly (keyof CostForm)[] = ['start_date', 'end_date']

export function CostPage() {
  const { id } = useParams()
  if (id === undefined) return <CostForm cost={null} />
  // The route stays mounted when switching between costs
  return <EditCost key={id} id={id} />
}

function EditCost({ id }: { id: string }) {
  const cost = useRecurringCost(id)
  if (cost === null) {
    return (
      <MissingNotice
        title="Diesen Posten gibt es nicht"
        text="Er wurde gelöscht, oder der Link stimmt nicht."
        linkLabel="Zu Fixkosten"
        to={doneTo}
      />
    )
  }
  if (cost === undefined) return null
  return <CostForm cost={cost} />
}

function hasContract(cost: RecurringCost | null): boolean {
  return (
    cost !== null &&
    [
      cost.provider,
      cost.contract_number,
      cost.contract_end,
      cost.notice_period,
      cost.renewal_months,
    ].some((value) => value !== null)
  )
}

// A new cost is checked as a whole on Anlegen, a saved one saves each field on its own
function CostForm({ cost }: { cost: RecurringCost | null }) {
  const { addCost, updateCost, deleteCost, changeAmount, linkedTo } = useRecurringCostActions()
  const newAmount = useRef<SheetOpenHandle>(null)
  const today = useToday()
  const navigate = useNavigate()
  const [draft, setDraft] = useState<CostForm>({
    title: '',
    category: null,
    icon: null,
    tone: null,
    amount: '',
    interval: 'monthly',
    due_month: null,
    start_date: today,
    end_date: null,
    provider: '',
    contract_number: '',
    contract_end: null,
    notice_period: '',
    notice_unit: 'months',
    renewal_months: '',
  })
  const [noticeUnit, setNoticeUnit] = useState<NoticeUnit>(cost?.notice_unit ?? 'months')
  // Only on opening, or clearing the last contract field would close it while typing
  const [contractOpen] = useState(() => hasContract(cost))
  const shown = cost === null ? draft : costForm(cost, noticeUnit)
  const { errorOf, settle, replace } = useRejectedFields<keyof CostForm, CostFormField>({
    ...problems,
    start_date: shown.end_date === null ? problems.start_date : 'Ein Datum bis zum Ende wählen.',
  })
  const icons: readonly CostIconName[] = shown.category === null ? [] : costIcons[shown.category]
  const linked = cost === null ? { bins: [], tasks: [] } : linkedTo(cost.id)

  const change = (next: CostChange): boolean => {
    if (cost === null) {
      const updated = applyCostChange(draft, next)
      setDraft(updated)
      const changed = (Object.keys(updated) as (keyof CostForm)[]).filter(
        (field) => updated[field] !== draft[field],
      )
      // Only the end is marked when it lies before the start, so a new start can fix it
      settle(next.field === 'start_date' ? [...changed, 'end_date'] : changed, [])
      return true
    }
    if (next.field === 'notice_unit') setNoticeUnit(next.value)
    const result = costChange(cost, next, noticeUnit)
    // Start and end are checked against each other, so either one can fix the other
    const fixed = dates.includes(next.field) ? dates : [next.field]
    settle(fixed, 'wrong' in result ? [result.wrong] : [])
    if ('wrong' in result) return false
    if (Object.keys(result.fields).length > 0) updateCost(cost.id, result.fields)
    return true
  }

  return (
    <Page>
      <PageHeader title={cost === null ? 'Neuer Posten' : 'Posten bearbeiten'} />
      <form
        className={styles.form}
        onSubmit={
          cost === null
            ? (event) => {
                event.preventDefault()
                const read = readCostForm(draft)
                if ('wrong' in read) {
                  showWrong(event.currentTarget, () => replace(read.wrong))
                  return
                }
                addCost(read.values)
                void navigate(doneTo, { replace: true })
              }
            : undefined
        }
      >
        <TextField
          label="Was zahlt ihr?"
          type="text"
          autoComplete="off"
          maxLength={recurringCostLimits.title}
          value={shown.title}
          onCommit={(value) => change({ field: 'title', value })}
          error={errorOf('title')}
        />
        <ChipGroup
          label="Art"
          error={errorOf('category')}
          options={costCategories.map((value) => ({ value, label: categoryLabels[value] }))}
          value={shown.category}
          onChange={(value) => change({ field: 'category', value })}
        />
        {shown.category !== null && (
          <>
            {icons.length > 1 && (
              <IconChoice
                label="Welches Symbol?"
                icons={icons.map((name) => ({ name, label: iconLabels[name] }))}
                value={costIcon(shown.category, shown.icon)}
                tone={costTone(shown.category, shown.tone)}
                onChange={(value) => change({ field: 'icon', value })}
              />
            )}
            <ToneChoice
              label="Welche Farbe?"
              value={costTone(shown.category, shown.tone)}
              icon={costIcon(shown.category, shown.icon)}
              onChange={(value) => change({ field: 'tone', value })}
            />
          </>
        )}
        <div className={styles.amount}>
          <TextField
            label="Betrag in Euro"
            type="decimal"
            width="short"
            autoComplete="off"
            value={shown.amount}
            onCommit={(value) => change({ field: 'amount', value })}
            error={errorOf('amount')}
          />
          {cost !== null && canChangeAmount(cost, today) && (
            <Button size="small" variant="ghost" onClick={() => newAmount.current?.open()}>
              Neuer Betrag ab …
            </Button>
          )}
        </div>
        <SegmentedControl
          label="Wie oft?"
          options={intervals}
          value={shown.interval}
          onChange={(value) => change({ field: 'interval', value })}
        />
        {shown.interval !== 'monthly' && (
          <ChipGroup
            label="Fällig ab"
            error={errorOf('due_month')}
            options={months.map((label, index) => ({ value: index + 1, label }))}
            value={shown.due_month}
            onChange={(value) => change({ field: 'due_month', value })}
          />
        )}
        <DateChoice
          label="Beginn"
          options={[{ label: 'Heute', date: today }]}
          date={shown.start_date}
          suggestion={today}
          fieldLabel="Beginn am"
          error={errorOf('start_date')}
          onChange={(date) => change({ field: 'start_date', value: calendarDayOrNull(date) })}
        />
        <DateChoice
          label="Ende"
          options={[]}
          none={{ label: 'Kein Ende' }}
          date={shown.end_date}
          suggestion={today}
          fieldLabel="Ende am"
          error={errorOf('end_date')}
          onChange={(date) => change({ field: 'end_date', value: calendarDayOrNull(date) })}
        />
        {linked.tasks.length + linked.bins.length > 0 && (
          <fieldset className={styles.group}>
            <legend>Gehört zu</legend>
            {linked.tasks.map((task) => (
              <LinkCard
                key={task.id}
                to={`/recurring/${task.id}`}
                icon={task.icon}
                tone="idle"
                title={task.title}
                detail={intervalLabel(task.interval_months)}
              />
            ))}
            {linked.bins.map((bin) => (
              <LinkCard
                key={bin.id}
                to={`/bins/${bin.id}`}
                icon="trash"
                tone="idle"
                title={bin.name}
                detail={null}
              />
            ))}
          </fieldset>
        )}
        <details className={styles.contract} open={contractOpen}>
          <summary className={styles.summary}>
            <Icon name="caret-right" size="s" />
            Vertrag
          </summary>
          <div className={styles.contractFields}>
            <TextField
              label="Anbieter"
              type="text"
              autoComplete="off"
              maxLength={recurringCostLimits.provider}
              value={shown.provider}
              onCommit={(value) => change({ field: 'provider', value })}
            />
            <TextField
              label="Vertragsnummer"
              type="code"
              autoComplete="off"
              maxLength={recurringCostLimits.contract_number}
              value={shown.contract_number}
              onCommit={(value) => change({ field: 'contract_number', value })}
            />
            <DateChoice
              label="Laufzeitende"
              options={[]}
              none={{ label: 'Ohne' }}
              date={shown.contract_end}
              suggestion={today}
              fieldLabel="Laufzeitende am"
              onChange={(date) => change({ field: 'contract_end', value: calendarDayOrNull(date) })}
            />
            <fieldset>
              <legend>Kündigungsfrist</legend>
              <div className={styles.notice}>
                <TextField
                  label="Anzahl"
                  labelDisplay="hidden"
                  type="integer"
                  autoComplete="off"
                  maxLength={3}
                  value={shown.notice_period}
                  onCommit={(value) => change({ field: 'notice_period', value })}
                  error={errorOf('notice_period')}
                />
                <SegmentedControl
                  label="Einheit"
                  legend="hidden"
                  options={noticeUnits}
                  value={shown.notice_unit}
                  onChange={(value) => change({ field: 'notice_unit', value })}
                />
              </div>
            </fieldset>
            <TextField
              label="Verlängert sich um Monate"
              type="integer"
              width="short"
              autoComplete="off"
              maxLength={3}
              hint="Leer, wenn er sich nicht verlängert."
              value={shown.renewal_months}
              onCommit={(value) => change({ field: 'renewal_months', value })}
              error={errorOf('renewal_months')}
            />
          </div>
        </details>
        {cost === null && (
          <Button type="submit" variant="primary">
            Anlegen
          </Button>
        )}
      </form>
      {cost !== null && (
        <NewAmountSheet
          ref={newAmount}
          cost={cost}
          today={today}
          onSave={({ ended, next }) => {
            changeAmount(cost.id, ended, next)
            void navigate(doneTo, { replace: true })
          }}
        />
      )}
      {cost !== null && (
        <DetailFooter doneTo={doneTo} name={cost.title} onDelete={() => deleteCost(cost)} />
      )}
    </Page>
  )
}
