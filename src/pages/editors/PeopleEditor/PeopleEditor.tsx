import { useState } from 'react'
import { PersonAvatar } from '@/components/blocks/PersonAvatar/PersonAvatar'
import { Button } from '@/components/ui/Button/Button'
import { Card } from '@/components/ui/Card/Card'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog/ConfirmDialog'
import { ListRow } from '@/components/ui/ListRow/ListRow'
import { removePerson, usePeople, type PersonEntry } from '@/data/people'
import { NewPersonForm } from './NewPersonForm'

function signInText(person: PersonEntry, me: string) {
  if (person.id === me) return 'Du, meldet sich an'
  return person.email === null
    ? 'Ohne Anmeldung, zum Zuweisen'
    : `Meldet sich an mit ${person.email}`
}

// The setup shows the same list and form
export function PeopleEditor() {
  const { people, me } = usePeople()
  const [leaving, setLeaving] = useState<PersonEntry | null>(null)
  const name = leaving?.name ?? ''

  return (
    <>
      <Card padding="inline">
        <ul role="list" aria-label="Personen">
          {people.map((person) => (
            <ListRow
              key={person.id}
              as="li"
              start={<PersonAvatar person={person} size="large" />}
              title={person.name}
              to={null}
              details={[signInText(person, me)]}
              overflow="wrap"
              end={
                person.id !== me && (
                  <Button
                    variant="ghost"
                    size="small"
                    aria-label={`${person.name} entfernen`}
                    onClick={() => setLeaving(person)}
                  >
                    Entfernen
                  </Button>
                )
              }
            />
          ))}
        </ul>
      </Card>

      <NewPersonForm people={people} />

      <ConfirmDialog
        open={leaving !== null}
        message={`${name} entfernen?`}
        detail={`Todos und Einkäufe von ${name} sind danach niemandem zugewiesen. Geräte und Kurzbefehle von ${name} verschwinden mit.`}
        confirmLabel={`${name} entfernen`}
        onConfirm={() => {
          if (leaving !== null) removePerson(leaving.id)
          setLeaving(null)
        }}
        onCancel={() => setLeaving(null)}
      />
    </>
  )
}
