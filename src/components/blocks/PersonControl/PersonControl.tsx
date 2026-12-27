import { PersonAvatar, type Person } from '@/components/blocks/PersonAvatar/PersonAvatar'
import { ChipGroup } from '@/components/ui/ChipGroup/ChipGroup'

type PersonControlProps = {
  label: string
  people: readonly (Person & { id: string })[]
  me: string
  value: string | null
  onChange: (value: string | null) => void
}

// Cannot collide with a person id, those have 15 characters
const all = 'all'

function personOption(person: Person & { id: string }) {
  return {
    value: person.id,
    label: person.name,
    leading: <PersonAvatar person={person} size="small" />,
  }
}

export function PersonControl({ label, people, me, value, onChange }: PersonControlProps) {
  if (people.length <= 1) return null

  const options = [
    ...people.filter((person) => person.id === me).map(personOption),
    ...people.filter((person) => person.id !== me).map(personOption),
    {
      value: all,
      label: 'Alle',
      leading: <PersonAvatar person={null} size="small" />,
    },
  ]

  return (
    <ChipGroup
      label={label}
      options={options}
      value={value ?? all}
      onChange={(choice) => onChange(choice === all ? null : choice)}
    />
  )
}
