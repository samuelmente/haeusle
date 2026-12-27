import { shortcutIdentity } from '@/lib/shortcutIdentity'
import { pb } from './pocketbase'
import { newRecordId } from './recordId'

export type Shortcut = { id: string; name: string }

export type ShortcutKey = { name: string; identity: string; key: string }

export const shortcutLimits = { name: 50 } as const

// The list rule shows only the person's own shortcuts
export async function readShortcuts(): Promise<Shortcut[]> {
  const records = await pb.collection('shortcuts').getFullList({ sort: 'name' })
  return records.map(({ id, name }) => ({ id, name }))
}

export async function addShortcut(name: string): Promise<ShortcutKey> {
  const identity = shortcutIdentity(name, newRecordId().slice(0, 4))
  const key = newRecordId() + newRecordId()
  await pb.collection('shortcuts').create({
    email: identity,
    password: key,
    passwordConfirm: key,
    user: pb.authStore.record?.id,
    name,
  })
  return { name, identity, key }
}

export async function removeShortcut(shortcut: Shortcut) {
  await pb.collection('shortcuts').delete(shortcut.id)
}
