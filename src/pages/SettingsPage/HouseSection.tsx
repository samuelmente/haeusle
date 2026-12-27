import { LinkCard } from '@/components/ui/LinkCard/LinkCard'
import { Section } from '@/components/ui/Section/Section'
import { usePeople } from '@/data/people'
import { useRooms } from '@/data/rooms'
import { useModules } from '@/data/settings'
import { useTodos } from '@/data/todos'
import { modules } from '@/lib/modules'

export function HouseSection() {
  const { people } = usePeople()
  const rooms = useRooms()
  const { categories } = useTodos()
  const { enabled } = useModules()

  return (
    <Section title="Euer Haus" note="Gilt für alle im Haus.">
      <div>
        <LinkCard
          to="/settings/modules"
          icon="stack"
          tone="idle"
          title="Bereiche"
          detail={
            enabled.length === modules.length
              ? 'Alle an'
              : `${enabled.length} von ${modules.length} an`
          }
          variant="row"
        />
        <LinkCard
          to="/settings/people"
          icon="users"
          tone="idle"
          title="Personen"
          detail="Namen, Farben und Anmeldung"
          count={people.length}
          variant="row"
        />
        <LinkCard
          to="/settings/rooms"
          icon="door"
          tone="idle"
          title="Räume"
          detail="Etagen, Icons"
          count={rooms.length}
          variant="row"
        />
        <LinkCard
          to="/settings/categories"
          icon="tag"
          tone="idle"
          title="Todo-Kategorien"
          detail="Umbenennen oder zusammenführen"
          count={categories.length}
          variant="row"
        />
      </div>
    </Section>
  )
}
