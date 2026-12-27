export type ModuleEntry<Key extends string> = {
  key: Key
  needs: readonly Key[]
}

// Every key is also the path of the module's pages
export const modules = [
  { key: 'shopping', needs: [] },
  { key: 'bins', needs: [] },
  { key: 'recurring', needs: [] },
  { key: 'projects', needs: [] },
  { key: 'costs', needs: [] },
] as const satisfies readonly ModuleEntry<string>[]

export type ModuleKey = (typeof modules)[number]['key']

export function enabledModules<Key extends string>(
  modules: readonly ModuleEntry<Key>[],
  disabled: readonly string[],
): Key[] {
  const indirect: string[] = []
  for (const key of disabled) {
    indirect.push(...switchedOffWith(modules, key))
  }

  return modules
    .filter((module) => !disabled.includes(module.key) && !indirect.includes(module.key))
    .map((module) => module.key)
}

export function switchedOffWith<Key extends string>(
  modules: readonly ModuleEntry<Key>[],
  key: string,
): Key[] {
  let disabled = [key]
  let count = 0
  while (count !== disabled.length) {
    count = disabled.length
    disabled.push(
      ...modules
        .filter((module) => module.needs.some((need) => disabled.includes(need)))
        .map((module) => module.key),
    )
    disabled = [...new Set(disabled)]
  }
  return modules
    .filter((module) => disabled.includes(module.key) && key !== module.key)
    .map((module) => module.key)
}

export function moduleAt<Key extends string>(
  modules: readonly ModuleEntry<Key>[],
  pathname: string,
): Key | null {
  const [, first] = pathname.split('/')
  return modules.find((module) => module.key === first)?.key ?? null
}
