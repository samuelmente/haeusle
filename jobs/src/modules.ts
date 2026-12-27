import type { SettingsResponse, TypedPocketBase } from '../../src/data/pocketbase-types.ts'
import { enabledModules, modules, type ModuleKey } from '../../src/lib/modules.ts'

export function enabledIn(settings: Pick<SettingsResponse, 'disabled_modules'>): ModuleKey[] {
  return enabledModules(modules, settings.disabled_modules)
}

// Read on every run: a switch in the app takes effect without a restart
export async function enabledNow(pb: TypedPocketBase): Promise<ModuleKey[]> {
  const [settings] = await pb.collection('settings').getFullList({ fields: 'disabled_modules' })
  // A migration adds the only record, without it the instance is broken
  if (settings === undefined) throw new Error('The settings record is missing')
  return enabledIn(settings)
}
