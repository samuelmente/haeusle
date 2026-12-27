import { Avatar } from '@/components/ui/Avatar/Avatar'
import type { AvatarSize } from '@/components/ui/Avatar/Avatar.variants'
import type { PaletteTone } from '@/styles/tones'

export type Person = { initials: string; tone: PaletteTone; name: string }

type PersonAvatarProps = {
  person: Person | null
  size?: AvatarSize
}

export function PersonAvatar({ person, size }: PersonAvatarProps) {
  if (person === null) return <Avatar variant="empty" label="Alle" size={size} />
  return (
    <Avatar
      variant="person"
      initials={person.initials}
      tone={person.tone}
      label={person.name}
      size={size}
    />
  )
}
