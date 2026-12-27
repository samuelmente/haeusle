import { queryOptions, useQuery, useSuspenseQuery } from '@tanstack/react-query'
import { sortByName } from '@/lib/names'
import type { PaletteTone } from '@/styles/tones'
import { useAuth } from './auth'
import { collections } from './collections'
import { DEFAULT_COMPANION } from './personRecord'
import type { UsersCompanionOptions, UsersNotifyTypesOptions } from './pocketbase-types'
import { saveChanges } from './saveChange'

type Person = {
  id: string
  initials: string
  tone: PaletteTone
  name: string
  email: string | null
  companion: UsersCompanionOptions
  brief_seen_at: string | null
  brief_later_until: string | null
}

export type NotifyType = UsersNotifyTypesOptions

type NotifySettings = {
  notify_time: string
  notify_types: NotifyType[]
}

export type PersonEntry = Person & NotifySettings

type PeopleValue = {
  people: PersonEntry[]
  me: string
  signedInPerson: PersonEntry
}

export const peopleQuery = queryOptions({
  queryKey: collections.users.queryKey,
  queryFn: collections.users.list,
  select: sortByName,
})

export function usePeople(): PeopleValue {
  const { data: people } = useSuspenseQuery(peopleQuery)
  const { userId } = useAuth()
  // Unreachable below the layout route. The throw only narrows the type
  if (userId === null) {
    throw new Error('usePeople needs a signed-in person')
  }
  const signedInPerson = people.find((person) => person.id === userId)
  // Unreachable: the users list rule shows every account to a signed-in person. The throw only narrows the type
  if (signedInPerson === undefined) {
    throw new Error('The signed-in person is missing from users')
  }
  return { people, me: userId, signedInPerson }
}

// Reads only the cache: the error page also shows a figure when the list cannot load
export function useCompanion(): UsersCompanionOptions {
  const { userId } = useAuth()
  const { data: people } = useQuery({ ...peopleQuery, enabled: false })
  return people?.find((person) => person.id === userId)?.companion ?? DEFAULT_COMPANION
}

export const personLimits = { initials: 2 } as const

// The minimum must match the users migration, bcrypt reads no more than 71 bytes
export const passwordLimits = { min: 12, max: 71 } as const

export type NewPerson = Pick<PersonEntry, 'name' | 'initials' | 'tone' | 'email'> & {
  password: string | null
}

// Not through the queue of writes: it waits on the device and would keep the password there
export async function addPerson({ email, password, ...person }: NewPerson) {
  // Without an email nobody signs in, PocketBase still wants a password
  const secret = password ?? crypto.randomUUID()
  const record = await collections.users.records.create({
    ...person,
    email: email ?? '',
    emailVisibility: true,
    password: secret,
    passwordConfirm: secret,
  })
  collections.users.applyEvent('create', collections.users.fromRecord(record))
}

export function removePerson(id: string) {
  saveChanges([collections.users.remove(id)])
}

function useUpdateMe() {
  const { me } = usePeople()
  return (changes: Partial<Omit<PersonEntry, 'id'>>) =>
    saveChanges([collections.users.update(me, changes)])
}

export function useProfile() {
  const { signedInPerson: person } = usePeople()
  const update = useUpdateMe()
  return {
    person,
    setInitials: (initials: string) => update({ initials }),
    setTone: (tone: PaletteTone) => update({ tone }),
    setCompanion: (companion: UsersCompanionOptions) => update({ companion }),
  }
}

export function useNotifySettings() {
  const { signedInPerson: person } = usePeople()
  const update = useUpdateMe()
  return {
    time: person.notify_time,
    types: person.notify_types,
    setTime: (notify_time: string) => update({ notify_time }),
    setTypes: (notify_types: NotifyType[]) => update({ notify_types }),
  }
}
