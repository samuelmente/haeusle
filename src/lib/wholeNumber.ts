export function wholeNumber(text: string, min: number, max: number): number | null {
  if (!/^(0|[1-9]\d*)$/.test(text)) return null
  const number = Number(text)
  return number >= min && number <= max ? number : null
}
