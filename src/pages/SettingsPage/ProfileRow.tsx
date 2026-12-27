import { Card } from '@/components/ui/Card/Card'
import { Icon } from '@/components/ui/Icon/Icon'
import { ListRow } from '@/components/ui/ListRow/ListRow'
import { PersonAvatar } from '@/components/blocks/PersonAvatar/PersonAvatar'
import { useProfile } from '@/data/people'

export function ProfileRow() {
  const { person } = useProfile()

  return (
    <Card padding="inline">
      <ListRow
        start={<PersonAvatar person={person} size="profile" />}
        title={person.name}
        titleSize="large"
        to="/settings/profile"
        details={['Initialen, Farbe und Figur']}
        end={<Icon name="caret-right" size="s" />}
      />
    </Card>
  )
}
