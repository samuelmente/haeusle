import { normalizeLink, webLink } from './link'

export type Carrier = 'dhl' | 'hermes' | 'dpd' | 'gls' | 'ups' | 'other'

export type TrackableItem = {
  carrier: Carrier | null
  tracking_number: string | null
  tracking_url: string | null
}

const templates = {
  dhl: (number) =>
    `https://www.dhl.de/de/privatkunden/pakete-empfangen/verfolgen.html?piececode=${number}`,
  hermes: (number) =>
    `https://www.myhermes.de/empfangen/sendungsverfolgung/sendungsinformation#${number}`,
  dpd: (number) => `https://tracking.dpd.de/status/de_DE/parcel/${number}`,
  gls: (number) => `https://gls-group.com/DE/de/paketverfolgung?match=${number}`,
  ups: (number) => `https://www.ups.com/track?loc=de_DE&tracknum=${number}`,
} satisfies Record<Exclude<Carrier, 'other'>, (number: string) => string>

// Ends up in an href, so http or https only
export function trackingUrl(item: TrackableItem): string | null {
  if (item.tracking_url !== null && webLink(item.tracking_url) !== null) return item.tracking_url
  if (item.tracking_number === null || item.carrier === null || item.carrier === 'other') {
    return null
  }
  const number = encodeURIComponent(item.tracking_number.replace(/\s/g, ''))
  return templates[item.carrier](number)
}

const formats = [
  { carrier: 'ups', pattern: /^1Z[\dA-Z]{16}$/i },
  { carrier: 'dhl', pattern: /^JJD\d+$/i },
  { carrier: 'dhl', pattern: /^00340434\d{12}$/ },
] as const satisfies readonly { carrier: Carrier; pattern: RegExp }[]

export function suggestCarrier(number: string): Carrier | null {
  return formats.find((format) => format.pattern.test(number))?.carrier ?? null
}

export function parseTracking(text: string, carrier: Carrier | null): TrackableItem {
  const compact = text.replace(/\s/g, '')
  if (compact === '') return { carrier: null, tracking_number: null, tracking_url: null }
  const link = normalizeLink(text)
  if (link !== null) return { carrier: null, tracking_number: null, tracking_url: link }
  return {
    carrier: suggestCarrier(compact) ?? carrier,
    tracking_number: compact,
    tracking_url: null,
  }
}
