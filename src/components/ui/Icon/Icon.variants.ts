import { paletteTones, statusTones } from '@/styles/tones'
import * as bold from './bold'
import * as duotone from './duotone'

export const iconNames = Object.keys(bold) as IconName[]
export const duotoneIconNames = Object.keys(duotone) as DuotoneIconName[]
export const iconSizes = ['s', 'm', 'l', 'xl'] as const
export const iconTones = [...statusTones, ...paletteTones] as const

export type IconName = keyof typeof bold
export type DuotoneIconName = keyof typeof duotone
export type IconSize = (typeof iconSizes)[number]
export type IconTone = (typeof iconTones)[number]

export const iconLabels = {
  armchair: 'Sessel',
  'arrows-clockwise': 'Wiederholen',
  baby: 'Baby',
  bank: 'Bank',
  basket: 'Korb',
  bathtub: 'Badewanne',
  bed: 'Bett',
  bell: 'Glocke',
  broom: 'Besen',
  'building-apartment': 'Wohnung',
  buildings: 'Reihenhaus',
  'charging-station': 'Wallbox',
  coins: 'Münzen',
  'cooking-pot': 'Kochtopf',
  couch: 'Sofa',
  desk: 'Schreibtisch',
  'device-mobile': 'Handy',
  door: 'Tür',
  drop: 'Wasser',
  export: 'Teilen',
  fan: 'Lüfter',
  'file-text': 'Dokument',
  'fire-extinguisher': 'Feuerlöscher',
  flame: 'Flamme',
  'fork-knife': 'Besteck',
  garage: 'Garage',
  'gas-can': 'Heizöl',
  gear: 'Zahnrad',
  hammer: 'Hammer',
  'hard-drives': 'Server',
  'hard-hat': 'Bauhelm',
  house: 'Haus',
  'house-line': 'Einfamilienhaus',
  ladder: 'Leiter',
  lamp: 'Lampe',
  laptop: 'Laptop',
  lightning: 'Strom',
  lock: 'Schloss',
  package: 'Paket',
  'paint-brush': 'Pinsel',
  'paint-roller': 'Farbrolle',
  pipe: 'Leitung',
  plant: 'Pflanze',
  receipt: 'Beleg',
  ruler: 'Lineal',
  'shield-check': 'Schild',
  shower: 'Dusche',
  siren: 'Melder',
  snowflake: 'Schneeflocke',
  'solar-panel': 'Solar',
  stack: 'Dämmung',
  stairs: 'Treppe',
  'sun-horizon': 'Horizont',
  't-shirt': 'Wäsche',
  tag: 'Etikett',
  'television-simple': 'Fernseher',
  thermometer: 'Thermometer',
  'thermometer-hot': 'Fernwärme',
  toilet: 'Toilette',
  trash: 'Tonne',
  tree: 'Baum',
  umbrella: 'Schirm',
  users: 'Personen',
  wall: 'Wand',
  warehouse: 'Keller',
  'washing-machine': 'Waschmaschine',
  'wifi-high': 'Internet',
  wrench: 'Werkzeug',
} satisfies Record<DuotoneIconName, string>
