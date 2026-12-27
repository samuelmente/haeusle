import { ChipGroup } from '@/components/ui/ChipGroup/ChipGroup'
import { DateField } from '@/components/ui/DateField/DateField'

type DateChoiceProps = {
  label: string
  options: readonly { label: string; date: string }[]
  none?: { label: string }
  date: string | null
  suggestion: string
  fieldLabel: string
  error?: string
  onChange: (date: string | null) => void
}

export function DateChoice({
  label,
  options,
  none,
  date,
  suggestion,
  fieldLabel,
  error,
  onChange,
}: DateChoiceProps) {
  const otherDate = date !== null && !options.some((option) => option.date === date)

  return (
    <ChipGroup
      label={label}
      error={error}
      after={
        <DateField
          variant="choice"
          label={fieldLabel}
          date={date}
          suggestion={suggestion}
          active={otherDate}
          onChange={onChange}
        />
      }
      options={options.map((option) => ({ value: option.date, label: option.label }))}
      none={none && { label: none.label, onSelect: () => onChange(null) }}
      value={date}
      onChange={onChange}
    />
  )
}
