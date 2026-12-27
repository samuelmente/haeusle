import { queryOptions } from '@tanstack/react-query'
import type { RecordAuthResponse } from 'pocketbase'
import type { PaletteTone } from '@/styles/tones'
import { pb } from './pocketbase'
import { queryClient } from './queryClient'

type SetupState = { people: boolean; codeNeeded: boolean }

export type FirstPerson = {
  code: string
  name: string
  initials: string
  tone: PaletteTone
  email: string
  password: string
}

export const setupQuery = queryOptions({
  queryKey: ['setup'],
  queryFn: () => pb.send<SetupState>('/api/setup', {}),
  // The first person or the end of the 30 minutes changes it while the page is open
  staleTime: 0,
})

export async function refreshSetup() {
  await queryClient.refetchQueries({ queryKey: setupQuery.queryKey })
}

export async function addFirstPerson(person: FirstPerson) {
  const { token, record } = await pb.send<RecordAuthResponse>('/api/setup/first-person', {
    method: 'POST',
    body: person,
  })
  pb.authStore.save(token, record)
}
