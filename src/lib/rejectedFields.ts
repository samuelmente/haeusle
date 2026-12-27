export function settleRejected<Field extends string>(
  current: readonly Field[],
  checked: readonly string[],
  wrong: readonly Field[],
): Field[] {
  return [...current.filter((field) => !checked.includes(field)), ...wrong]
}
