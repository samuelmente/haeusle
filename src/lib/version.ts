const parts = (version: string) => version.split('.').map(Number)

export function isVersion(value: string): boolean {
  return /^\d+\.\d+\.\d+$/.test(value)
}

export function compareVersions(a: string, b: string): number {
  const left = parts(a)
  const right = parts(b)
  for (const [index, part] of left.entries()) {
    const difference = part - (right[index] ?? 0)
    if (difference !== 0) return difference
  }
  return 0
}
