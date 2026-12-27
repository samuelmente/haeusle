// The first word of this list found in the title wins, so activities come before rooms
const iconByWord = [
  ['dämm', 'stack'],
  ['streich', 'paint-roller'],
  ['tapez', 'paint-roller'],
  ['solar', 'solar-panel'],
  ['wallbox', 'charging-station'],
  ['rauchmelder', 'siren'],
  ['dusch', 'shower'],
  ['bad', 'bathtub'],
  ['toilette', 'toilet'],
  ['wc', 'toilet'],
  ['küche', 'cooking-pot'],
  ['sofa', 'couch'],
  ['bett', 'bed'],
  ['lampe', 'lamp'],
  ['licht', 'lamp'],
  ['tür', 'door'],
  ['garage', 'garage'],
  ['keller', 'warehouse'],
  ['thermostat', 'thermometer'],
  ['heiz', 'flame'],
  ['strom', 'lightning'],
  ['elektr', 'lightning'],
  ['rohr', 'drop'],
  ['wasser', 'drop'],
  ['baum', 'tree'],
  ['hecke', 'tree'],
  ['garten', 'plant'],
  ['beet', 'plant'],
] as const

export type TitleIcon = (typeof iconByWord)[number][1]

export function iconFromTitle(title: string): TitleIcon | null {
  const lower = title.toLowerCase()
  return iconByWord.find(([word]) => lower.includes(word))?.[1] ?? null
}
