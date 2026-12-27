declare const brand: unique symbol

export type Cents = number & { readonly [brand]: 'Cents' }

export function cents(value: number): Cents {
  return Math.round(value) as Cents
}

// Digits stay strings, money never passes through a float
export function centsFromDigits(euros: string, fraction: string): Cents | null {
  const roundUp = fraction.charAt(2) >= '5' ? 1 : 0
  const amount = Number(euros) * 100 + Number(fraction.slice(0, 2).padEnd(2, '0')) + roundUp
  return Number.isSafeInteger(amount) ? cents(amount) : null
}

const euroText = /^(\d{1,3}(?:[.\s]\d{3})+|\d+)(?:[.,](\d{1,2}))?$/

export function parseEuro(text: string): Cents | null {
  const match = euroText.exec(text.replaceAll('€', '').trim())
  if (match === null) return null
  const [, euros = '', fraction = ''] = match
  return centsFromDigits(euros.replace(/[.\s]/g, ''), fraction)
}

const priceInput = new Intl.NumberFormat('de-DE', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
  useGrouping: false,
})

export function euroInput(amount: Cents): string {
  return priceInput.format(amount / 100)
}
